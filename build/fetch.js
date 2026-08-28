"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.fetchToTemp = exports.fetch = void 0;
function os() {
  const data = _interopRequireWildcard(require("os"));
  os = function () {
    return data;
  };
  return data;
}
function path() {
  const data = _interopRequireWildcard(require("path"));
  path = function () {
    return data;
  };
  return data;
}
function fs() {
  const data = _interopRequireWildcard(require("fs"));
  fs = function () {
    return data;
  };
  return data;
}
function stream() {
  const data = _interopRequireWildcard(require("stream"));
  stream = function () {
    return data;
  };
  return data;
}
function _promises() {
  const data = require("stream/promises");
  _promises = function () {
    return data;
  };
  return data;
}
function _crypto() {
  const data = require("crypto");
  _crypto = function () {
    return data;
  };
  return data;
}
var _errors = require("./errors");
function _getRequireWildcardCache(nodeInterop) { if (typeof WeakMap !== "function") return null; var cacheBabelInterop = new WeakMap(); var cacheNodeInterop = new WeakMap(); return (_getRequireWildcardCache = function (nodeInterop) { return nodeInterop ? cacheNodeInterop : cacheBabelInterop; })(nodeInterop); }
function _interopRequireWildcard(obj, nodeInterop) { if (!nodeInterop && obj && obj.__esModule) { return obj; } if (obj === null || typeof obj !== "object" && typeof obj !== "function") { return { default: obj }; } var cache = _getRequireWildcardCache(nodeInterop); if (cache && cache.has(obj)) { return cache.get(obj); } var newObj = {}; var hasPropertyDescriptor = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var key in obj) { if (key !== "default" && Object.prototype.hasOwnProperty.call(obj, key)) { var desc = hasPropertyDescriptor ? Object.getOwnPropertyDescriptor(obj, key) : null; if (desc && (desc.get || desc.set)) { Object.defineProperty(newObj, key, desc); } else { newObj[key] = obj[key]; } } } newObj.default = obj; if (cache) { cache.set(obj, newObj); } return newObj; }
async function unwrapFetchResult(response) {
  const data = await response.text();
  try {
    return JSON.parse(data);
  } catch (e) {
    return data;
  }
}

/**
 * Downloads the given `url` to the OS's temp folder and
 * returns the path to it.
 */
const fetchToTemp = async url => {
  const result = await global.fetch(url);
  if (result.status >= 400) {
    throw new _errors.CLIError(`Fetch request failed with status ${result.status}`);
  }
  if (result.body === null) {
    throw new _errors.CLIError('Fetch request failed - empty body');
  }
  const fileName = path().basename(new URL(url).pathname) || 'download';
  const tmpFile = path().join(os().tmpdir(), `react-native-cli-${(0, _crypto().randomUUID)()}-${fileName}`);
  const body = stream().Readable.fromWeb(result.body);
  const dest = fs().createWriteStream(tmpFile, {
    flags: 'wx'
  });
  let created = false;
  dest.once('open', () => {
    created = true;
  });
  try {
    await (0, _promises().pipeline)(body, dest);
    return tmpFile;
  } catch (error) {
    if (created) {
      await fs().promises.unlink(tmpFile).catch(() => {});
    }
    throw error;
  }
};
exports.fetchToTemp = fetchToTemp;
const fetch = async (url, options) => {
  const result = await global.fetch(url, options);
  const data = await unwrapFetchResult(result);
  if (result.status >= 400) {
    throw new _errors.CLIError(`Fetch request failed with status ${result.status}: ${data}.`);
  }
  return {
    status: result.status,
    headers: result.headers,
    data
  };
};
exports.fetch = fetch;

//# sourceMappingURL=fetch.js.map