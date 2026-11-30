# Veritas Odyssey

The `site` directory contains the public game portal and the Godot HTML5 export.

## Publish the browser game

The GitHub Actions workflow deploys `site` to GitHub Pages whenever changes are pushed to `main`. The repository's Pages source is configured to **GitHub Actions**. The first deployment publishes the portal; the browser game is linked from its home page.

The exported game data file is tracked with Git LFS because it exceeds GitHub's regular file-size limit. The Pages workflow checks out LFS files before deployment. The game is about 140 MB; the first browser load requires an internet connection and downloads the game data. Its service worker can then cache the game for offline use in supported browsers.

The game page uses a custom launch shell with a single Play button and limits the canvas pixel ratio to 1.5 on touch devices to reduce mobile graphics-buffer use. The service worker activates updated shells immediately. Preserve these changes when replacing the Godot web export.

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

## iPhone and Browser versions 
For Apple products or wanting a browser version follow these steps: 
1. open link into browser
2. click share
3. scroll down and select 'Add to homescreen'

There should now be an app button on your device name Veritas Odyssey where you can launch and play the game in full screen mode. 
Initially to launch the game and you will need internet or wifi connection. once you have created your player and save file you can play completely offline, even in aeroplane mode. 

##Safety First
The main aim of this game is to provide a completely safe gaming experience for our children. There is no risk of outside interference or interaction with unknown people. 
Veritas Odyssey provides a safe and educational RPG open world game that can be played at their own pace and knowledge level. 

https://benem14.github.io/Veritas-Odyssey/
