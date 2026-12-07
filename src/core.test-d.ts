import { expectTypeOf, it } from "vitest";
import { Result } from "./index";

const parse = (valid: boolean) => (valid ? Result.ok(42) : Result.err(new Error("Invalid input")));

it("allows transforms and matching on an inferred Ok and Err union", () => {
  const result = parse(true);
  const mapped = result.map((value) => value.toFixed());
  const mappedError = result.mapError((error) => error.message);
  const message = mapped.match({
    ok: (value) => value.toUpperCase(),
    err: (error) => error.message,
  });

  expectTypeOf(mapped).toEqualTypeOf<Result<string, Error>>();
  expectTypeOf(mappedError).toEqualTypeOf<Result<number, string>>();
  expectTypeOf(message).toEqualTypeOf<string>();
});

it("still allows an explicit return type with a declared Result receiver", () => {
  const result: Result<number, Error> = parse(true);

  expectTypeOf(result.map<string>((value) => value.toFixed())).toEqualTypeOf<
    Result<string, Error>
  >();
  expectTypeOf(result.mapError<string>((error) => error.message)).toEqualTypeOf<
    Result<number, string>
  >();
  expectTypeOf(
    result.match<string>({
      ok: (value) => value.toFixed(),
      err: (error) => error.message,
    }),
  ).toEqualTypeOf<string>();
});

it("preserves the inferred union through sync and async observers", () => {
  const result = parse(true);
  const tapped = result.tap((value) => expectTypeOf(value).toEqualTypeOf<number>());
  const tappedError = result.tapError((error) => expectTypeOf(error).toEqualTypeOf<Error>());
  const tappedBoth = result.tapBoth({
    ok: (value) => expectTypeOf(value).toEqualTypeOf<number>(),
    err: (error) => expectTypeOf(error).toEqualTypeOf<Error>(),
  });
  const tappedAsync = result.tapAsync(async (value) => {
    expectTypeOf(value).toEqualTypeOf<number>();
  });
  const tappedErrorAsync = result.tapErrorAsync(async (error) => {
    expectTypeOf(error).toEqualTypeOf<Error>();
  });
  const tappedBothAsync = result.tapBothAsync({
    ok: async (value) => {
      expectTypeOf(value).toEqualTypeOf<number>();
    },
    err: async (error) => {
      expectTypeOf(error).toEqualTypeOf<Error>();
    },
  });

  expectTypeOf(tapped).toEqualTypeOf<typeof result>();
  expectTypeOf(tappedError).toEqualTypeOf<typeof result>();
  expectTypeOf(tappedBoth).toEqualTypeOf<typeof result>();
  expectTypeOf(tappedAsync).toEqualTypeOf<Promise<typeof result>>();
  expectTypeOf(tappedErrorAsync).toEqualTypeOf<Promise<typeof result>>();
  expectTypeOf(tappedBothAsync).toEqualTypeOf<Promise<typeof result>>();
});
