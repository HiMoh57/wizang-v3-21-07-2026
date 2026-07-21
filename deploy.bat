@echo off
echo ==========================================
echo Wizang AI - Deployment Script
echo ==========================================

echo 1. Linking Supabase project (You may be asked to log in)...
call npx supabase link --project-ref fslxmffidlzbxyqhfvnv

echo.
echo 2. Pushing Database Schema...
call npx supabase db push

echo.
echo 3. Setting Secrets for Edge Functions...
call npx supabase secrets set TAVILY_API_KEY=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
call npx supabase secrets set GOOGLE_API_KEY=AIzaSyCM9Ru6IkzipzawNhyM-2tkHeFj8TZLPLQ

echo.
echo 4. Deploying Edge Functions...
call npx supabase functions deploy live-answer --no-verify-jwt

echo.
echo ==========================================
echo Deployment Complete!
echo ==========================================
pause
