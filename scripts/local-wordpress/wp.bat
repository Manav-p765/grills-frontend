@echo off
REM WP-CLI shortcut. Runs against the cms/ install from anywhere in the project.
pushd "%~dp0..\..\cms"
php "%~dp0..\..\tools\wp-cli.phar" %*
popd
