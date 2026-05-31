import { supabase } from '../lib/supabase';

async function checkTables() {
    const { data, error } = await supabase.from('saved_places').select('*').limit(1);
    if (error) {
        console.log('Error or table does not exist:', error.message);
    } else {
        console.log('Table saved_places exists');
    }
}

checkTables();
