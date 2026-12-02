export function isLocalPreviewEnv(env = process.env) {
  return env.INCLUDE_LOCAL_CONTACTS === '1';
}

export function assertLocalPreviewAllowed(env = process.env) {
  const localPreview = isLocalPreviewEnv(env);
  const isCi = (env.CI ?? '').toLowerCase() === 'true' || env.CI === '1';
  const isPublicBuild = env.PUBLIC_BUILD === '1';
  if (localPreview && (isCi || isPublicBuild)) {
    throw new Error(
      'Local Preview Build (INCLUDE_LOCAL_CONTACTS=1) is forbidden when CI=true or PUBLIC_BUILD=1.'
    );
  }
}
