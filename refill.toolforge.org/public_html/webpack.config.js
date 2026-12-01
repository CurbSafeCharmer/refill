const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const { VueLoaderPlugin } = require('vue-loader');
const config = require(`./config.${process.env.NODE_ENV}.js`);

module.exports = {
  entry: {
    app: [
      './src/main.js'
    ]
  },
  output: {
    path: path.resolve(__dirname, './dist'),
    publicPath: config.publicPath,
    filename: '[name].[fullhash].js',
    assetModuleFilename: '[name].[contenthash][ext]',
  },
  resolve: {
    extensions: ['.js', '.vue'],
    modules: [
      'node_modules',
      'libs',
    ],
    alias: {
      'messages': path.resolve(__dirname, '../../messages'),
    },
  },
  module: {
    rules: [
      {
        test: /\.css$/,
        use: [ 'style-loader', 'css-loader' ],
      },
      {
        test: /\.scss$/,
        use: [
          'style-loader',
          'css-loader',
          {
            loader: 'sass-loader',
            options: {
              implementation: require('sass'),
              api: 'modern',
            },
          },
        ],
      },
      {
        test: /\.vue$/,
        loader: 'vue-loader',
      },
      {
        test: /\.(png|jpe?g|gif|svg|eot|woff2|woff|ttf)$/,
        type: 'asset/resource'
      },
    ],
  },
  devServer: {
    port: 8087,
    historyApiFallback: {
      rewrites: [
        { from: /\/app\.js$/, to: '/app.js' },
        { from: /./, to: '/index.html' },
      ],
    },
  },
  performance: {
    hints: false,
  },
  devtool: 'eval-source-map',
  plugins: [
    new HtmlWebpackPlugin({
      template: 'template.html',
    }),
    new VueLoaderPlugin(),
    new webpack.DefinePlugin({
      'staticConfig': JSON.stringify(config),
      __VUE_OPTIONS_API__: true,
      __VUE_PROD_DEVTOOLS__: false,
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
    }),
  ],
  optimization: {},
}

if (process.env.NODE_ENV === 'production') {
  module.exports.devtool = 'source-map';
  // http://vue-loader.vuejs.org/en/workflow/production.html
  module.exports.plugins = (module.exports.plugins || []).concat([
    new webpack.DefinePlugin({
      'process.env': {
        NODE_ENV: '"production"',
      },
    }),
    new webpack.LoaderOptionsPlugin({
      minimize: true,
    }),
  ]);
}

module.exports.mode = process.env.NODE_ENV;
