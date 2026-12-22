// The one place that makes the tag and the install address of a release. The input is the version in package.json.
export const releaseTag = (version) => `v${version}`;

export const releaseAddress = (version) =>
	`https://github.com/moeghashim/tensquads-ui/releases/download/${releaseTag(version)}/tensquads-ui.tgz`;
