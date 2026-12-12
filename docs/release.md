# Release process

1. Update the package version in `package.json`, both root version fields in `package-lock.json`, the root README version table and the package CHANGELOG.
2. Run the package and repository checks, then merge through a pull request after the required review.
3. Only main-branch pushes in `bacnh85/pi-extensions` may publish to npm when the version differs from the registry. Forks run checks without publishing.
4. Upstream packages use the public `@bacnh85/` namespace (`publishConfig.access: "public"`). Test fork changes from the source checkout.
