// File: craco.config.js - REPLACE WITH THIS SIMPLE VERSION
module.exports = {
  babel: {
    plugins: [
      '@babel/plugin-transform-classes',
      '@babel/plugin-transform-parameters'
    ]
  },
  webpack: {
    configure: (webpackConfig) => {
      // Fix for survey-analytics ES modules
      webpackConfig.module.rules.push({
        test: /\.mjs$/,
        include: /node_modules/,
        type: 'javascript/auto',
        resolve: {
          fullySpecified: false
        }
      });
      
      // Handle .mjs files from survey packages
      webpackConfig.module.rules.forEach(rule => {
        if (rule.oneOf) {
          rule.oneOf.forEach(oneOfRule => {
            if (oneOfRule.test && oneOfRule.test.toString().includes('tsx')) {
              oneOfRule.include = [
                oneOfRule.include,
                /node_modules\/survey-/
              ].filter(Boolean);
            }
          });
        }
      });
      
      return webpackConfig;
    }
  },
  // Handle TypeScript/ES modules issues
  typescript: {
    enableTypeChecking: true
  }
};
