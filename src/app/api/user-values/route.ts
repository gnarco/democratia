import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET - Récupérer les valeurs acceptées par l'utilisateur
export async function GET() {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const { data, error } = await supabase
      .from('user_values')
      .select('value_id, accepted, accepted_at')
      .eq('user_id', user.id)

    if (error) {
      console.error('Error fetching user values:', error)
      return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }

    return NextResponse.json({ values: data })
  } catch (error) {
    console.error('Error in GET user-values:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// POST - Sauvegarder les valeurs acceptées
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const body = await request.json()
    const { acceptedValueIds } = body as { acceptedValueIds: number[] }

    if (!acceptedValueIds || !Array.isArray(acceptedValueIds)) {
      return NextResponse.json({ error: 'acceptedValueIds requis' }, { status: 400 })
    }

    // Préparer les données à insérer
    const valuesToInsert = acceptedValueIds.map(valueId => ({
      user_id: user.id,
      value_id: valueId,
      accepted: true,
      accepted_at: new Date().toISOString(),
    }))

    // Upsert les valeurs (insert ou update si existe déjà)
    const { error } = await supabase
      .from('user_values')
      .upsert(valuesToInsert, {
        onConflict: 'user_id,value_id',
      })

    if (error) {
      console.error('Error saving user values:', error)
      return NextResponse.json({ error: 'Erreur lors de la sauvegarde' }, { status: 500 })
    }

    // Mettre à jour le profil pour marquer l'onboarding comme terminé
    await supabase
      .from('user_profiles')
      .update({ onboarding_complete: true, updated_at: new Date().toISOString() })
      .eq('id', user.id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error in POST user-values:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
