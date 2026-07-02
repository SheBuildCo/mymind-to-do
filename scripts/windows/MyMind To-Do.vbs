' Runs start-mymind-todo.bat with its console window hidden, so launching
' this file (or a shortcut pinned to it) never flashes a black CMD window.
Set shell = CreateObject("WScript.Shell")
scriptDir = Left(WScript.ScriptFullName, InStrRev(WScript.ScriptFullName, "\"))
shell.Run """" & scriptDir & "start-mymind-todo.bat""", 0, False
