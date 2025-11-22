module.exports = function(api) {
  // Cache the configuration for better performance
  api.cache(true);
  
  return {
    // Expo preset untuk React Native
    presets: ['babel-preset-expo'],
    
    // Babel plugins
    plugins: [
      // Module resolver untuk path mapping
      [
        'module-resolver',
        {
          // Root directory
          root: ['./'],
          
          // File extensions yang akan di-resolve
          extensions: [
            '.js',
            '.jsx',
            '.ts',
            '.tsx',
            '.android.js',
            '.android.tsx',
            '.ios.js',
            '.ios.tsx'
          ],
          
          // Path mapping (alias)
          alias: {
            // Root alias
            '@': './',
            
            // Specific folder aliases
            '@/app': './app',
            '@/lib': './lib',
            '@/components': './components',
            '@/constants': './constants',
            '@/assets': './assets',
            '@/hooks': './hooks',
          }
        }
      ]
    ],
  };
};