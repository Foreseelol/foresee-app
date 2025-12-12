const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)

// Add Node.js polyfills
config.resolver.alias = {
  ...config.resolver.alias,
  crypto: 'crypto-browserify',
  stream: 'stream-browserify',
  path: 'path-browserify',
  url: 'url',
  fs: false, // Mock fs entirely
  os: false,
  util: 'util',
  net: false,
  tls: false,
}

// Block problematic files that use Node.js APIs
config.resolver.blockList = [
  // Block specific files that cause Node.js import issues
  /.*\/node_modules\/@coral-xyz\/anchor\/dist\/cjs\/nodewallet\.js$/,
  /.*\/node_modules\/@coral-xyz\/anchor\/dist\/cjs\/provider\/env\.js$/,
  /.*\/node_modules\/@coral-xyz\/anchor\/dist\/cjs\/workspace\/.*\.js$/,
  /.*\/node_modules\/@coral-xyz\/anchor\/src\/nodewallet\.ts$/,
]

// Custom resolver to handle problematic imports
const originalResolveRequest = config.resolver.resolveRequest
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // If trying to import nodewallet or other Node.js specific modules, return null
  if (moduleName.includes('nodewallet') || moduleName.includes('/provider/env') || moduleName.includes('/workspace/')) {
    return {
      type: 'empty',
    }
  }

  // For all other requests, use the original resolver
  if (originalResolveRequest) {
    return originalResolveRequest(context, moduleName, platform)
  }

  return context.resolveRequest(context, moduleName, platform)
}

const resolveRequestWithPackageExports = (context, moduleName, platform) => {
  // Package exports in `isows` (a `viem`) dependency are incompatible, so they need to be disabled
  if (moduleName === 'isows') {
    const ctx = {
      ...context,
      unstable_enablePackageExports: false,
    }
    return ctx.resolveRequest(ctx, moduleName, platform)
  }

  // Package exports in `zustand@4` are incompatible, so they need to be disabled
  if (moduleName.startsWith('zustand')) {
    const ctx = {
      ...context,
      unstable_enablePackageExports: false,
    }
    return ctx.resolveRequest(ctx, moduleName, platform)
  }

  // Package exports in `jose` are incompatible, so the browser version is used
  if (moduleName === 'jose') {
    const ctx = {
      ...context,
      unstable_conditionNames: ['browser'],
    }
    return ctx.resolveRequest(ctx, moduleName, platform)
  }

  // The following block is only needed if you are
  // running React Native 0.78 *or older*.
  if (moduleName.startsWith('@privy-io/')) {
    const ctx = {
      ...context,
      unstable_enablePackageExports: true,
    }
    return ctx.resolveRequest(ctx, moduleName, platform)
  }

  return context.resolveRequest(context, moduleName, platform)
}

config.resolver.resolveRequest = resolveRequestWithPackageExports

// Disable symlinks for better compatibility
config.resolver.symlinks = false

// Handle platform-specific extensions
config.resolver.platforms = ['native', 'android', 'ios', 'web']

module.exports = config
