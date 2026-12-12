// JSON does not expose describe.configure({ mode: "serial" }). Inspect the
// collected suite, including helper registrations. Unknown modes fail closed.
export default class ParallelReporter {
	onBegin(config, root) {
		function splittable(suite) {
			return ["none", "parallel"].includes(suite._parallelMode) && suite.suites.every(splittable);
		}
		config.metadata.canSplit = root.suites.every(
			(project) => project._parallelMode === "parallel" && splittable(project),
		);
		config.metadata.grepTitlesMatch = root
			.allTests()
			.every(
				(test) =>
					typeof test._grepTitleWithTags === "function" &&
					test._grepTitleWithTags() === test.titlePath().join(" "),
			);
	}
}
