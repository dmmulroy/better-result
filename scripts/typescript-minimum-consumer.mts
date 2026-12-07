import { Result, TaggedError, matchErrorPartial } from "better-result";

class MinimumVersionError extends TaggedError("MinimumVersionError")<{
  message: string;
}> {}

const result = Result.err(new MinimumVersionError({ message: "minimum version smoke test" }));
const message = matchErrorPartial(result.error, {
  MinimumVersionError: (error) => error.message,
});

void message;

const load = (ok: boolean) => (ok ? Result.ok(42) : result);
const label = load(true)
  .map((value) => value.toFixed())
  .tapError((error) => {
    void error.message;
  })
  .match({
    ok: (value) => value,
    err: (error) => error.message,
  });

void label;
