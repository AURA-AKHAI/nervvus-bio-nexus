import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

const getLeadsCSV = createServerFn({ method: 'GET' })
  .handler(async () => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    
    // Using explicit selection and manual casting to bypass generated type lag
    const { data: leads, error } = await supabaseAdmin
      .from('lead_requests')
      .select('nome, email, trilha, agendado_em, created_at')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('[export] fetch failed', error)
      throw new Error('Failed to fetch leads')
    }

    const header = 'Nome,Email,Trilha,Horario Agendado,Data Criacao\n'
    if (!leads || leads.length === 0) {
      return header
    }

    const rows = (leads as any[]).map(lead => {
      return [
        `"${(lead.nome || '').replace(/"/g, '""')}"`,
        `"${(lead.email || '').replace(/"/g, '""')}"`,
        `"${(lead.trilha || '').replace(/"/g, '""')}"`,
        `"${(lead.agendado_em || '').replace(/"/g, '""')}"`,
        `"${(lead.created_at || '').replace(/"/g, '""')}"`
      ].join(',')
    }).join('\n')

    return header + rows
  })

export const Route = createFileRoute('/api/public/leads-export')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const csv = await getLeadsCSV()
          
          return new Response(csv, {
            headers: {
              'Content-Type': 'text/csv; charset=utf-8',
              'Content-Disposition': `attachment; filename="leads-nervvus-${new Date().toISOString().split('T')[0]}.csv"`
            }
          })
        } catch (err) {
          return new Response('Internal Server Error', { status: 500 })
        }
      }
    }
  }
})
