# REA environment for this box. Source before running rea with Ghidra:
#   source ~/workspace/rea-tools/rea-env.sh
# Installed 2026-12-11, all free, user-local under ~/workspace/rea-tools/.
export REA_TOOLS_DIR="$HOME/workspace/rea-tools"
export PATH="$REA_TOOLS_DIR/npm-global/bin:$PATH"
export JAVA_HOME="$REA_TOOLS_DIR/jdk-25.0.5.1+2"
export GHIDRA_INSTALL_DIR="$REA_TOOLS_DIR/ghidra_12.2_PUBLIC"
export PATH="$JAVA_HOME/bin:$PATH"
