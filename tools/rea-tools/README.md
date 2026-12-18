# REA Tools (environment only)

`rea-env.sh` wires up the reverse-engineering toolchain on a box: it points `JAVA_HOME` at a user-local JDK 25 and `GHIDRA_INSTALL_DIR` at Ghidra 12.2, and puts the npm-global bin on PATH. Source it before running REA with Ghidra.

The JDK, Ghidra, downloads and npm-global installs themselves are not in this repo (about 2.2 GB of third-party binaries). Install them under `~/workspace/rea-tools/` with the directory names the script expects. The REA skill that drives this toolchain lives in `skills/rea/`.
