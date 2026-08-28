"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.getNpmRegistryUrl = void 0;
exports.getNpmVersionIfAvailable = getNpmVersionIfAvailable;
exports.getTemplateVersion = getTemplateVersion;
exports.isProjectUsingNpm = isProjectUsingNpm;
exports.npmResolveConcreteVersion = npmResolveConcreteVersion;
function _child_process() {
  const data = require("child_process");
  _child_process = function () {
    return data;
  };
  return data;
}
function _findUp() {
  const data = _interopRequireDefault(require("find-up"));
  _findUp = function () {
    return data;
  };
  return data;
}
function _semver() {
  const data = _interopRequireDefault(require("semver"));
  _semver = function () {
    return data;
  };
  return data;
}
function _interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }
/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

function getNpmVersionIfAvailable() {
  let npmVersion;
  try {
    // execSync returns a Buffer -> convert to string
    npmVersion = ((0, _child_process().execSync)('npm --version', {
      stdio: [0, 'pipe', 'ignore']
    }).toString() || '').trim();
    return npmVersion;
  } catch (error) {
    return null;
  }
}
function isProjectUsingNpm(cwd) {
  return _findUp().default.sync('package-lock.json', {
    cwd
  });
}
const getNpmRegistryUrl = (() => {
  // Lazily resolve npm registry url since it is only needed when initializing a
  // new project.
  let registryUrl = '';
  return () => {
    if (!registryUrl) {
      try {
        registryUrl = (0, _child_process().execSync)('npm config get registry --workspaces=false --include-workspace-root').toString().trim();
      } catch {
        registryUrl = 'https://registry.npmjs.org/';
      }
    }
    return registryUrl;
  };
})();
exports.getNpmRegistryUrl = getNpmRegistryUrl;
function getNpmPackageUrl(packageName, version) {
  const url = new URL(getNpmRegistryUrl());
  const packagePath = encodeURIComponent(packageName);
  url.pathname = `${url.pathname.replace(/\/?$/, '/')}${packagePath}${version === undefined ? '' : `/${encodeURIComponent(version)}`}`;
  return url;
}

/**
 * Convert an npm tag to a concrete version, for example:
 * - next -> 0.75.0-rc.0
 * - nightly -> 0.75.0-nightly-20240618-5df5ed1a8
 */
async function npmResolveConcreteVersion(packageName, tagOrVersion) {
  const url = getNpmPackageUrl(packageName, tagOrVersion);
  const resp = await fetch(url);
  if ([200,
  // OK
  301,
  // Moved Permanemently
  302,
  // Found
  304,
  // Not Modified
  307,
  // Temporary Redirect
  308 // Permanent Redirect
  ].indexOf(resp.status) === -1) {
    throw new Error(`Unknown version ${packageName}@${tagOrVersion}`);
  }
  const json = await resp.json();
  return json.version;
}
async function getTemplateVersion(reactNativeVersion) {
  const json = await fetch(getNpmPackageUrl('@react-native-community/template')).then(resp => resp.json());

  // We are abusing which npm metadata is publicly available through the registry. Scripts
  // is always captured, and we use this in the Github Action that manages our releases to
  // capture the version of React Native the template is built with.
  //
  // Users are interested in:
  // - IF there a match for React Native MAJOR.MINOR.PATCH?
  //    - Yes: if there are >= 2 versions, pick the one last published. This lets us release
  //           specific fixes for React Native versions.
  //    - No: we don't have a version of the template for a version of React Native. There should
  //          at a minimum be at least one version cut for each MAJOR.MINOR.PATCH since 0.75. Before this
  //          the template was shipped with React Native
  let latestVersion;
  let latestPublished = -Infinity;
  for (const [templateVersion, pkg] of Object.entries(json.versions)) {
    var _pkg$scripts, _pkg$scripts2;
    const rnVersion = (pkg === null || pkg === void 0 ? void 0 : (_pkg$scripts = pkg.scripts) === null || _pkg$scripts === void 0 ? void 0 : _pkg$scripts.reactNativeVersion) ?? (pkg === null || pkg === void 0 ? void 0 : (_pkg$scripts2 = pkg.scripts) === null || _pkg$scripts2 === void 0 ? void 0 : _pkg$scripts2.version);
    if (rnVersion !== reactNativeVersion || !_semver().default.valid(rnVersion)) {
      // This is a very early version that doesn't have the correct metadata embedded
      continue;
    }
    const published = new Date(json.time[templateVersion]).getTime();
    if (latestVersion === undefined || published > latestPublished) {
      latestVersion = templateVersion;
      latestPublished = published;
    }
  }
  return latestVersion;
}

//# sourceMappingURL=npm.js.map