
import { createClient } from '@supabase/supabase-js';


const supabaseUrl = 'https://vvcmkuvahrpssvhobqkg.supabase.co';


const supabaseKey = 'sb_publishable_CFsYMWFGl9j0TJf1ZtyoAw_325b_4ho';

export const supabase = createClient(supabaseUrl, supabaseKey);