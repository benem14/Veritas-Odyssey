# Veritas Odyssey

The `site` directory contains the public game portal and the Godot HTML5 export.

## Publish the browser game

The GitHub Actions workflow deploys `site` to GitHub Pages whenever changes are pushed to `main`. The repository's Pages source is configured to **GitHub Actions**. The first deployment publishes the portal; the browser game is linked from its home page.

The exported game data file is tracked with Git LFS because it exceeds GitHub's regular file-size limit. The Pages workflow checks out LFS files before deployment. The game is about 140 MB; the first browser load requires an internet connection and downloads the game data. Its service worker can then cache the game for offline use in supported browsers.

The game page uses a custom launch shell with a single Play button, starts the game without waiting for the background PWA update check, and limits the canvas pixel ratio to 1.25 on touch devices (1.0 on devices reporting 2 GB of memory or less) to reduce mobile graphics-buffer use. Service-worker updates never force a page reload; the shell displays an update notice so players can choose when to reopen. Large game assets are returned without waiting for their cache write, and failed cache writes preserve the previous offline build. The shell also detects interrupted launches and exposes browser diagnostics when startup fails. Preserve these changes when replacing the Godot web export.

## Publish Windows and Android downloads

The Windows installer is available in the [v1.5.0 release](https://github.com/benem14/Veritas-Odyssey/releases/tag/v1.5.0). The Android `.apk` has not been uploaded yet. To add it:

1. Create a GitHub Release in this repository.
2. Attach the Android `.apk` as a release asset.
3. Publish the release; the portal's download link points to the latest release.

**NOTE:** 
On initial download of the .exe you will have a windows security popup in blue. 
Click 'More Information' 
It should give the option to 'Run Anyway'
That should launch the game without an issue and be fine after the initial launch.

The browser export by itself cannot be converted into native Windows or Android installers; those need to be exported separately from the Godot project.

## Build the Microsoft Store MSIX

The **Build Microsoft Store MSIX** workflow is separate from the Pages deployment workflow and runs only when manually started from GitHub Actions. It downloads the unchanged Windows executable from release `v1.5.0`, packages it with the Store manifest and assets in `msix`, and validates the unsigned package with the Windows SDK's `MakeAppx.exe`. Download `VeritasOdyssey_1.5.0.0_x64.msix` from the completed workflow run's artifacts, then upload it to the existing Partner Center submission. No signing certificate is used by this workflow.
