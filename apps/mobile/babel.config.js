module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      './babel-span-mantem.js',
      [
        'module-resolver',
        {
          root: ['.'],
          alias: { '@': './' },
        },
      ],
    ],
  };
};
