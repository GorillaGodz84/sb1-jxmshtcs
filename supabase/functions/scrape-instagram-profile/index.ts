import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { checkRateLimit } from "../_shared/rateLimit.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface InstagramProfile {
  username: string;
  fullName: string;
  biography: string;
  followers: number;
  following: number;
  posts: number;
  profilePicUrl: string;
  isVerified: boolean;
  recentPosts: Array<{
    url: string;
    caption: string;
    likes: number;
    comments: number;
    timestamp: string;
  }>;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    // Rate limiting: 10 requests per minute per IP
    const clientIp = req.headers.get("x-forwarded-for") || "unknown";
    const rateLimit = checkRateLimit(clientIp, 10, 60000);

    if (!rateLimit.allowed) {
      return new Response(
        JSON.stringify({
          error: "Rate limit exceeded",
          retryAfter: Math.ceil((rateLimit.resetAt - Date.now()) / 1000),
        }),
        {
          status: 429,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
            "X-RateLimit-Limit": "10",
            "X-RateLimit-Remaining": rateLimit.remaining.toString(),
            "X-RateLimit-Reset": new Date(rateLimit.resetAt).toISOString(),
          },
        }
      );
    }

    const { username } = await req.json();

    if (!username) {
      return new Response(
        JSON.stringify({ error: "Username is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Instagram's public endpoint (no auth needed)
    const instagramUrl = `https://www.instagram.com/${username}/?__a=1&__d=dis`;
    
    const response = await fetch(instagramUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "application/json",
      },
    });

    if (!response.ok) {
      // If JSON endpoint fails, try scraping the HTML
      const htmlUrl = `https://www.instagram.com/${username}/`;
      const htmlResponse = await fetch(htmlUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });

      if (!htmlResponse.ok) {
        throw new Error(`Failed to fetch profile: ${htmlResponse.status}`);
      }

      const html = await htmlResponse.text();
      
      // Extract JSON data from HTML
      const jsonMatch = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
      if (!jsonMatch) {
        throw new Error("Could not extract profile data");
      }

      const jsonData = JSON.parse(jsonMatch[1]);
      
      // Parse the structured data
      const profile: InstagramProfile = {
        username: jsonData.alternateName?.replace('@', '') || username,
        fullName: jsonData.name || '',
        biography: jsonData.description || '',
        followers: parseInt(jsonData.interactionStatistic?.find((s: any) => s.interactionType?.includes('FollowAction'))?.userInteractionCount || '0'),
        following: 0, // Not available in public HTML
        posts: 0, // Not available in public HTML
        profilePicUrl: jsonData.image || '',
        isVerified: false,
        recentPosts: [],
      };

      return new Response(
        JSON.stringify({ success: true, data: profile }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const data = await response.json();
    const userData = data?.graphql?.user || data?.data?.user;

    if (!userData) {
      throw new Error("Invalid response format");
    }

    // Extract recent posts
    const recentPosts = (userData.edge_owner_to_timeline_media?.edges || []).slice(0, 12).map((edge: any) => ({
      url: `https://www.instagram.com/p/${edge.node.shortcode}/`,
      caption: edge.node.edge_media_to_caption?.edges[0]?.node?.text || '',
      likes: edge.node.edge_liked_by?.count || 0,
      comments: edge.node.edge_media_to_comment?.count || 0,
      timestamp: new Date(edge.node.taken_at_timestamp * 1000).toISOString(),
    }));

    const profile: InstagramProfile = {
      username: userData.username,
      fullName: userData.full_name,
      biography: userData.biography,
      followers: userData.edge_followed_by?.count || 0,
      following: userData.edge_follow?.count || 0,
      posts: userData.edge_owner_to_timeline_media?.count || 0,
      profilePicUrl: userData.profile_pic_url_hd || userData.profile_pic_url,
      isVerified: userData.is_verified || false,
      recentPosts,
    };

    return new Response(
      JSON.stringify({ success: true, data: profile }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error('Error scraping Instagram:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        note: "Instagram may be blocking automated requests. This is a common limitation with free scraping."
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});