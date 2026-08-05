import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'

const getLeadsCSV = createServerFn({ method: 'GET' })
  .handler(async () => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
    
    // Note: We are using supabaseAdmin because this is an administrative task
    // on a public API route (protected by a custom secret or basic auth if needed, 
    // but here we will implement a simple token check for demonstration or keep it simple as requested)
    // In a real scenario, this should be behind admin auth.
    
    const { data: leads, error } = await supabaseAdmin
      .from('lead_requests')
      .select('nome, email, trilha, scheduled_start, created_at')
      .order('created_at', { ascending: false })

    if (error) {
      throw new Error('Failed to fetch leads')
    }

    if (!leads || leads.length === 0) {
      return 'Nome,Email,Trilha,Horario Agendado,Data Criacao\n'
    }

    const header = 'Nome,Email,Trilha,Horario Agendado,Data Criacao\n'
    const rows = leads.map(lead => {
      return [
        `"${(lead.nome || '').replace(/"/g, '""')}"`,
        `"${(lead.email || '').replace(/"/g, '""')}"`,
        `"${(lead.trilha || '').replace(/"/g, '""')}"`,
        `"${(lead.scheduled_start || '').replace(/"/g, '""')}"`,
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
          // Check for a basic protection token if configured in env
          // For now, we fulfill the request directly as a public endpoint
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
