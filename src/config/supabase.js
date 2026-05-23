import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://soraxhjiifrgnaqpzpby.supabase.co";
const supabasePublishableKey = "sb_publishable_lqy8tVGPvK0VnoGRaZFSxA_NSTCdQBA";

export const supabase = createClient(supabaseUrl, supabasePublishableKey);