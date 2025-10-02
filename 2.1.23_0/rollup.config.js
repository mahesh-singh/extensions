import commonjs from '@rollup/plugin-commonjs';
import nodeResolve from '@rollup/plugin-node-resolve';
import replace from '@rollup/plugin-replace';
import indexHTML from 'rollup-plugin-index-html';
import copy from 'rollup-plugin-cpy'
import postcss from 'rollup-plugin-postcss';

export default [
  {
    input: './src/index.html',
    output: {
      dir: 'dist',
      format: 'esm'
    },
    plugins: [
      nodeResolve(),
      commonjs(),
      postcss({
        extensions: ['.css']
      }),
      indexHTML(),
      replace({
        preventAssignment: true,
        values: {
          'process.env.NODE_ENV': JSON.stringify('production'),
          'STORE_LEADS_CHROME_EXTENSION_VERSION': process.env.npm_package_version,
        },
      }),
      copy({
        files: ['./src/**/*.png', './src/**/*.svg', './node_modules/@shoelace-style/shoelace/dist/assets/icons/*.svg'],
        dest: 'dist/assets/icons',
      }),
    ],
  },
  // webcomponents-bundle.js
  // Required to use any web components within a chrome extension.
  // https://stackoverflow.com/questions/30022350/registering-a-custom-element-from-a-chrome-extension
  {
    input: './src/scripts/webcomponents-bundle.js',
    output: {
      dir: 'dist',
      format: 'iife',
    },
    plugins: [
      nodeResolve()
    ]
  },
  // content script
  {
    input: './src/scripts/content_script.js',
    output: {
      dir: 'dist',
      format: 'iife',
    },
    plugins: [
      replace({
        preventAssignment: true,
        values: {
          'process.env.NODE_ENV': JSON.stringify('production'),
          'STORE_LEADS_CHROME_EXTENSION_VERSION': process.env.npm_package_version,
        },
      }),
      nodeResolve()
    ]
  },
  // service worker
  {
    input: './src/scripts/service_worker.js',
    output: {
      dir: 'dist',
      format: 'iife',
    },
    plugins: [
      nodeResolve(),
      replace({
        preventAssignment: true,
        values: {
          'process.env.NODE_ENV': JSON.stringify('production'),
          'STORE_LEADS_CHROME_EXTENSION_VERSION': process.env.npm_package_version,
        },
      }),
    ]
  }
];
