"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
function _fs() {
  const data = _interopRequireDefault(require("fs"));
  _fs = function () {
    return data;
  };
  return data;
}
function _path() {
  const data = _interopRequireDefault(require("path"));
  _path = function () {
    return data;
  };
  return data;
}
function _util() {
  const data = require("util");
  _util = function () {
    return data;
  };
  return data;
}
var _walk = _interopRequireDefault(require("./walk"));
function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }
/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

const copyBinaryFile = (0, _util().promisify)(_fs().default.copyFile);
/**
 * Copy files (binary included) recursively.
 */
async function copyFiles(srcPath, destPath, options = {}) {
  const files = (0, _walk.default)(srcPath, filePath => {
    var _options$exclude;
    return ((_options$exclude = options.exclude) === null || _options$exclude === void 0 ? void 0 : _options$exclude.some(p => filePath.search(p) !== -1)) ?? false;
  });
  return Promise.all(files.map(async absoluteSrcFilePath => {
    const relativeFilePath = _path().default.relative(srcPath, absoluteSrcFilePath);
    await copyFile(absoluteSrcFilePath, _path().default.resolve(destPath, relativeFilePath));
  }));
}

/**
 * Copy a file to given destination.
 */
async function copyFile(srcPath, destPath) {
  if (_fs().default.lstatSync(srcPath).isDirectory()) {
    if (!_fs().default.existsSync(destPath)) {
      _fs().default.mkdirSync(destPath);
    }
    // Not recursive
    return;
  }
  await copyBinaryFile(srcPath, destPath);
  return destPath;
}
var _default = copyFiles;
exports.default = _default;

//# sourceMappingURL=copyFiles.js.map