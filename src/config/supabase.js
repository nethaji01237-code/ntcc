import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://oteeydoykrsnqsbzmeuo.supabase.co";
const supabasePublishableKey = "sb_publishable_xOZx3VXA_P5vzFYFC5yi0w_eDsWu9dO";

export const supabase = createClient(supabaseUrl, supabasePublishableKey);