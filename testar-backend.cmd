@echo off
setlocal
set "JAVA_HOME=%ProgramFiles%\Eclipse Adoptium\jdk-17.0.21.10002-hotspot"
set "MAVEN_CMD=%ProgramData%\chocolatey\lib\maven\apache-maven-3.10.2\bin\mvn.cmd"

if not exist "%JAVA_HOME%\bin\java.exe" (
    echo JDK 17 nao encontrado em "%JAVA_HOME%".
    exit /b 1
)
if not exist "%MAVEN_CMD%" (
    echo Maven nao encontrado em "%MAVEN_CMD%".
    exit /b 1
)

call "%MAVEN_CMD%" -f "%~dp0backend\pom.xml" test
exit /b %ERRORLEVEL%
