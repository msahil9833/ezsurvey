// src/lib/supabase.ts - React version
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://qfkqnkwgbhbdejnaossh.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFma3Fua3dnYmhiZGVqbmFvc3NoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTEwMjY5MjAsImV4cCI6MjA2NjYwMjkyMH0.ZMoPy-4Xdd5_1URakfUC6F_qHqxmnxF1x-eK22dpJRo"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
