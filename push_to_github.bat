@echo off
echo Preparing to push to GitHub...
echo Target Repo: https://github.com/aryamanshetty03/tranzit-web.git

:: Remove origin if it exists to avoid errors on retry
git remote remove origin 2>nul

:: Add the specific remote
git remote add origin https://github.com/aryamanshetty03/tranzit-web.git

:: Rename branch to main (modern standard)
git branch -M main

:: Push
echo Pushing code...
git push -u origin main

echo.
echo If the push failed, please ensure:
echo 1. You created a repository named 'tranzit-web' on your GitHub account.
echo 2. You have permission to push to it.
echo.
pause
