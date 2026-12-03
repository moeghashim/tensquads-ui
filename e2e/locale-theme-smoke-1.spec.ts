import { defineSmokeCoverageTest, defineSmokeTests, SMOKE_SLICE_COUNT } from "./helpers/locale-theme-smoke";

defineSmokeCoverageTest();
defineSmokeTests(0, SMOKE_SLICE_COUNT);
