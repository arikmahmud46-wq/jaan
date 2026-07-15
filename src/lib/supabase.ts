
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nbkcpvimexruomwijthu.supabase.co';
const supabaseKey = 'sb_publishable_8edW0Nf75-5gpHz1yIoPYA_8Yyczo29';

export const supabase = createClient(supabaseUrl, supabaseKey);
