export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePassword(password: string): { valid: boolean; message?: string } {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  return { valid: true };
}

export function validateURL(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '')
    .slice(0, 1000);
}

export function validateBrandName(name: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!name || name.trim().length === 0) {
    errors.name = 'Brand name is required';
  } else if (name.length < 2) {
    errors.name = 'Brand name must be at least 2 characters';
  } else if (name.length > 100) {
    errors.name = 'Brand name must be less than 100 characters';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function validateWebsiteURL(url: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!url || url.trim().length === 0) {
    errors.url = 'Website URL is required';
  } else if (!validateURL(url)) {
    errors.url = 'Invalid URL format';
  } else if (url.length > 500) {
    errors.url = 'URL is too long';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function validateSocialHandle(handle: string, platform: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!handle || handle.trim().length === 0) {
    errors.handle = `${platform} handle is required`;
  } else if (handle.length > 50) {
    errors.handle = 'Handle is too long';
  } else if (!/^[a-zA-Z0-9._-]+$/.test(handle)) {
    errors.handle = 'Invalid handle format';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function validateIntakeForm(data: {
  brandName: string;
  website: string;
  instagram?: string;
  twitter?: string;
  facebook?: string;
  linkedin?: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  const brandValidation = validateBrandName(data.brandName);
  if (!brandValidation.valid) {
    Object.assign(errors, brandValidation.errors);
  }

  const urlValidation = validateWebsiteURL(data.website);
  if (!urlValidation.valid) {
    Object.assign(errors, urlValidation.errors);
  }

  if (data.instagram) {
    const igValidation = validateSocialHandle(data.instagram, 'Instagram');
    if (!igValidation.valid) {
      errors.instagram = igValidation.errors.handle;
    }
  }

  if (data.twitter) {
    const twitterValidation = validateSocialHandle(data.twitter, 'Twitter');
    if (!twitterValidation.valid) {
      errors.twitter = twitterValidation.errors.handle;
    }
  }

  if (data.facebook) {
    const fbValidation = validateSocialHandle(data.facebook, 'Facebook');
    if (!fbValidation.valid) {
      errors.facebook = fbValidation.errors.handle;
    }
  }

  if (data.linkedin) {
    const liValidation = validateSocialHandle(data.linkedin, 'LinkedIn');
    if (!liValidation.valid) {
      errors.linkedin = liValidation.errors.handle;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

export function validateAuthForm(data: {
  email: string;
  password: string;
}): ValidationResult {
  const errors: Record<string, string> = {};

  if (!data.email || data.email.trim().length === 0) {
    errors.email = 'Email is required';
  } else if (!validateEmail(data.email)) {
    errors.email = 'Invalid email format';
  }

  if (!data.password || data.password.length === 0) {
    errors.password = 'Password is required';
  } else {
    const passwordValidation = validatePassword(data.password);
    if (!passwordValidation.valid) {
      errors.password = passwordValidation.message!;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}
