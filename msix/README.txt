VERITAS ODYSSEY - Microsoft Store MSIX build kit
1. Extract this ZIP to a local folder.
2. Copy the original Veritas Odyssey.exe alongside Build-MSIX.cmd (not into Assets).
3. Install the Windows SDK if needed: https://developer.microsoft.com/windows/downloads/windows-sdk/
   Select the MSIX Packaging Tools component if available.
4. Right-click the extracted script files > Properties > Unblock if Windows marks them as downloaded, after reviewing the scripts. Double-click Build-MSIX.cmd.
5. Upload VeritasOdyssey_1.5.0.0_x64.msix to your existing Partner Center submission under Packages.
The output is unsigned for Store submission. Do not distribute it as a signed installer. Microsoft signs approved Store packages. Use Partner Center private testing/flight or a properly signed local test package to verify launch, saving/loading, and offline play. Existing unpackaged saves may not automatically migrate. Back up saves before testing. Restricted capability runFullTrust is required for the existing Win32 game; explain that it is a native Godot desktop game if requested. The version is assumed from the prior GitHub release; adjust before building if needed (Store revision must remain zero). Minimum Windows version selected: Windows 10 2004. No executable changes were made. Build and Windows certification tests have not been run in this Linux environment.
