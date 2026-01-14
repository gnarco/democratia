import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// GET - Récupérer les simulations de l'utilisateur
export async function GET() {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const { data, error } = await supabase
      .from('budget_simulations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching simulations:', error)
      return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }

    return NextResponse.json({ simulations: data })
  } catch (error) {
    console.error('Error in GET budget-simulations:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// POST - Sauvegarder une simulation de budget
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const body = await request.json()
    const {
      revenus,
      depenses,
      totalRevenus,
      totalDepenses,
      solde,
      profilIdeologique,
      isFinal = false,
    } = body

    if (!revenus || !depenses) {
      return NextResponse.json({ error: 'Données de budget requises' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('budget_simulations')
      .insert({
        user_id: user.id,
        revenus,
        depenses,
        total_revenus: totalRevenus,
        total_depenses: totalDepenses,
        solde,
        profil_ideologique: profilIdeologique,
        is_final: isFinal,
      })
      .select()
      .single()

    if (error) {
      console.error('Error saving simulation:', error)
      return NextResponse.json({ error: 'Erreur lors de la sauvegarde' }, { status: 500 })
    }

    return NextResponse.json({ success: true, simulation: data })
  } catch (error) {
    console.error('Error in POST budget-simulations:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
