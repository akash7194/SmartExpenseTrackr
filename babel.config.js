module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Required for Navigation
      'react-native-reanimated/plugin',
    ],
  };
};