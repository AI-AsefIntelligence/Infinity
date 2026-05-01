export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      analytics_daily: {
        Row: {
          brand: string | null
          created_at: string
          day: string
          id: string
          messages_clicked: number
          messages_opened: number
          messages_sent: number
          new_contacts: number
          orders_count: number
          pageviews: number
          revenue: number
          sessions: number
          tickets_count: number
          unique_visitors: number
          updated_at: string
          workspace: string
        }
        Insert: {
          brand?: string | null
          created_at?: string
          day: string
          id?: string
          messages_clicked?: number
          messages_opened?: number
          messages_sent?: number
          new_contacts?: number
          orders_count?: number
          pageviews?: number
          revenue?: number
          sessions?: number
          tickets_count?: number
          unique_visitors?: number
          updated_at?: string
          workspace: string
        }
        Update: {
          brand?: string | null
          created_at?: string
          day?: string
          id?: string
          messages_clicked?: number
          messages_opened?: number
          messages_sent?: number
          new_contacts?: number
          orders_count?: number
          pageviews?: number
          revenue?: number
          sessions?: number
          tickets_count?: number
          unique_visitors?: number
          updated_at?: string
          workspace?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          created_at: string
          description: string
          id: string
          image: string
          name: string
          product_count: number
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string
          id?: string
          image?: string
          name: string
          product_count?: number
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          image?: string
          name?: string
          product_count?: number
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      cms_pages: {
        Row: {
          created_at: string
          id: string
          is_published: boolean
          key: string
          title: string
          updated_at: string
          workspace: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_published?: boolean
          key: string
          title: string
          updated_at?: string
          workspace: string
        }
        Update: {
          created_at?: string
          id?: string
          is_published?: boolean
          key?: string
          title?: string
          updated_at?: string
          workspace?: string
        }
        Relationships: []
      }
      cms_sections: {
        Row: {
          block_type: string
          created_at: string
          id: string
          is_live: boolean
          page_id: string
          props: Json
          sort_order: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          block_type: string
          created_at?: string
          id?: string
          is_live?: boolean
          page_id: string
          props?: Json
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          block_type?: string
          created_at?: string
          id?: string
          is_live?: boolean
          page_id?: string
          props?: Json
          sort_order?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cms_sections_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "cms_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_activity: {
        Row: {
          activity_type: string
          anonymous_id: string | null
          contact_id: string | null
          id: string
          metadata: Json
          occurred_at: string
          title: string | null
          workspace: string | null
        }
        Insert: {
          activity_type: string
          anonymous_id?: string | null
          contact_id?: string | null
          id?: string
          metadata?: Json
          occurred_at?: string
          title?: string | null
          workspace?: string | null
        }
        Update: {
          activity_type?: string
          anonymous_id?: string | null
          contact_id?: string | null
          id?: string
          metadata?: Json
          occurred_at?: string
          title?: string | null
          workspace?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_activity_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_campaigns: {
        Row: {
          audience_id: string | null
          audience_kind: string
          body_html: string | null
          body_text: string | null
          channel: string
          clicked_count: number
          created_at: string
          created_by: string | null
          id: string
          name: string
          opened_count: number
          recipients_count: number
          scheduled_at: string | null
          sent_at: string | null
          sent_count: number
          status: string
          subject: string | null
          updated_at: string
          workspace: string
        }
        Insert: {
          audience_id?: string | null
          audience_kind?: string
          body_html?: string | null
          body_text?: string | null
          channel?: string
          clicked_count?: number
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          opened_count?: number
          recipients_count?: number
          scheduled_at?: string | null
          sent_at?: string | null
          sent_count?: number
          status?: string
          subject?: string | null
          updated_at?: string
          workspace: string
        }
        Update: {
          audience_id?: string | null
          audience_kind?: string
          body_html?: string | null
          body_text?: string | null
          channel?: string
          clicked_count?: number
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          opened_count?: number
          recipients_count?: number
          scheduled_at?: string | null
          sent_at?: string | null
          sent_count?: number
          status?: string
          subject?: string | null
          updated_at?: string
          workspace?: string
        }
        Relationships: []
      }
      crm_contact_tags: {
        Row: {
          contact_id: string
          created_at: string
          tag_id: string
        }
        Insert: {
          contact_id: string
          created_at?: string
          tag_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          tag_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_contact_tags_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_contact_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "crm_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_contacts: {
        Row: {
          brand_affinity: string[]
          channels: Json
          city: string | null
          country: string | null
          created_at: string
          date_of_birth: string | null
          education: string | null
          email: string
          first_anonymous_id: string | null
          first_name: string | null
          gender: string | null
          id: string
          interests: Json
          is_subscribed: boolean
          language: string | null
          last_name: string | null
          last_seen_at: string | null
          marketing_consent: boolean
          occupation: string | null
          phone: string | null
          shopping_frequency: string | null
          signup_metadata: Json
          signup_source_detail: string | null
          source: string | null
          spend_bracket: string | null
          total_orders: number
          total_spent: number
          total_tickets: number
          updated_at: string
          user_id: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
          workspaces: string[]
        }
        Insert: {
          brand_affinity?: string[]
          channels?: Json
          city?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          education?: string | null
          email: string
          first_anonymous_id?: string | null
          first_name?: string | null
          gender?: string | null
          id?: string
          interests?: Json
          is_subscribed?: boolean
          language?: string | null
          last_name?: string | null
          last_seen_at?: string | null
          marketing_consent?: boolean
          occupation?: string | null
          phone?: string | null
          shopping_frequency?: string | null
          signup_metadata?: Json
          signup_source_detail?: string | null
          source?: string | null
          spend_bracket?: string | null
          total_orders?: number
          total_spent?: number
          total_tickets?: number
          updated_at?: string
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          workspaces?: string[]
        }
        Update: {
          brand_affinity?: string[]
          channels?: Json
          city?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          education?: string | null
          email?: string
          first_anonymous_id?: string | null
          first_name?: string | null
          gender?: string | null
          id?: string
          interests?: Json
          is_subscribed?: boolean
          language?: string | null
          last_name?: string | null
          last_seen_at?: string | null
          marketing_consent?: boolean
          occupation?: string | null
          phone?: string | null
          shopping_frequency?: string | null
          signup_metadata?: Json
          signup_source_detail?: string | null
          source?: string | null
          spend_bracket?: string | null
          total_orders?: number
          total_spent?: number
          total_tickets?: number
          updated_at?: string
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          workspaces?: string[]
        }
        Relationships: []
      }
      crm_list_members: {
        Row: {
          added_at: string
          contact_id: string
          list_id: string
        }
        Insert: {
          added_at?: string
          contact_id: string
          list_id: string
        }
        Update: {
          added_at?: string
          contact_id?: string
          list_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_list_members_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_list_members_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "crm_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_lists: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
          updated_at: string
          workspace: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          updated_at?: string
          workspace: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
          workspace?: string
        }
        Relationships: []
      }
      crm_messages: {
        Row: {
          campaign_id: string | null
          channel: string
          clicked_at: string | null
          contact_id: string | null
          created_at: string
          error: string | null
          id: string
          opened_at: string | null
          recipient: string
          sent_at: string | null
          status: string
          subject: string | null
          workspace: string
        }
        Insert: {
          campaign_id?: string | null
          channel?: string
          clicked_at?: string | null
          contact_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          opened_at?: string | null
          recipient: string
          sent_at?: string | null
          status?: string
          subject?: string | null
          workspace: string
        }
        Update: {
          campaign_id?: string | null
          channel?: string
          clicked_at?: string | null
          contact_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          opened_at?: string | null
          recipient?: string
          sent_at?: string | null
          status?: string
          subject?: string | null
          workspace?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_messages_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "crm_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_messages_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_notes: {
        Row: {
          author_id: string | null
          body: string
          contact_id: string
          created_at: string
          id: string
          workspace: string
        }
        Insert: {
          author_id?: string | null
          body: string
          contact_id: string
          created_at?: string
          id?: string
          workspace: string
        }
        Update: {
          author_id?: string | null
          body?: string
          contact_id?: string
          created_at?: string
          id?: string
          workspace?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_notes_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_pageviews: {
        Row: {
          anonymous_id: string
          contact_id: string | null
          id: string
          occurred_at: string
          path: string
          referrer: string | null
          session_id: string
          user_agent: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        Insert: {
          anonymous_id: string
          contact_id?: string | null
          id?: string
          occurred_at?: string
          path: string
          referrer?: string | null
          session_id: string
          user_agent?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          anonymous_id?: string
          contact_id?: string | null
          id?: string
          occurred_at?: string
          path?: string
          referrer?: string | null
          session_id?: string
          user_agent?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_pageviews_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_segments: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
          rules: Json
          updated_at: string
          workspace: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          rules?: Json
          updated_at?: string
          workspace: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          rules?: Json
          updated_at?: string
          workspace?: string
        }
        Relationships: []
      }
      crm_tags: {
        Row: {
          color: string
          created_at: string
          id: string
          name: string
          workspace: string
        }
        Insert: {
          color?: string
          created_at?: string
          id?: string
          name: string
          workspace: string
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          name?: string
          workspace?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          banner_image: string
          brand: string
          city: string
          created_at: string
          date: string
          description: string
          end_date: string | null
          faq: Json
          gallery: Json
          id: string
          is_featured: boolean
          lineup: Json | null
          og_image: string | null
          recap_url: string | null
          schedule: Json | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          status: string
          ticket_tiers: Json
          time: string
          title: string
          updated_at: string
          venue: string
          videos: Json
        }
        Insert: {
          banner_image?: string
          brand: string
          city?: string
          created_at?: string
          date: string
          description?: string
          end_date?: string | null
          faq?: Json
          gallery?: Json
          id?: string
          is_featured?: boolean
          lineup?: Json | null
          og_image?: string | null
          recap_url?: string | null
          schedule?: Json | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          status?: string
          ticket_tiers?: Json
          time?: string
          title: string
          updated_at?: string
          venue?: string
          videos?: Json
        }
        Update: {
          banner_image?: string
          brand?: string
          city?: string
          created_at?: string
          date?: string
          description?: string
          end_date?: string | null
          faq?: Json
          gallery?: Json
          id?: string
          is_featured?: boolean
          lineup?: Json | null
          og_image?: string | null
          recap_url?: string | null
          schedule?: Json | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          status?: string
          ticket_tiers?: Json
          time?: string
          title?: string
          updated_at?: string
          venue?: string
          videos?: Json
        }
        Relationships: []
      }
      homepage_banners: {
        Row: {
          accent_color: string
          created_at: string
          id: string
          image_url: string
          is_active: boolean
          link: string
          name: string
          sort_order: number
          tagline: string
          updated_at: string
        }
        Insert: {
          accent_color?: string
          created_at?: string
          id?: string
          image_url: string
          is_active?: boolean
          link?: string
          name: string
          sort_order?: number
          tagline?: string
          updated_at?: string
        }
        Update: {
          accent_color?: string
          created_at?: string
          id?: string
          image_url?: string
          is_active?: boolean
          link?: string
          name?: string
          sort_order?: number
          tagline?: string
          updated_at?: string
        }
        Relationships: []
      }
      navigation_items: {
        Row: {
          created_at: string
          href: string
          id: string
          is_visible: boolean
          label: string
          location: string
          parent_id: string | null
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          href: string
          id?: string
          is_visible?: boolean
          label: string
          location?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          href?: string
          id?: string
          is_visible?: boolean
          label?: string
          location?: string
          parent_id?: string | null
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "navigation_items_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "navigation_items"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string
          category: string
          compare_at_price: number | null
          created_at: string
          currency: string
          description: string
          id: string
          images: Json
          in_stock: boolean
          is_live: boolean
          is_new: boolean
          is_trending: boolean
          name: string
          og_image: string | null
          price: number
          seo_description: string | null
          seo_title: string | null
          slug: string
          specs: Json
          tags: Json
          updated_at: string
          variants: Json
        }
        Insert: {
          brand: string
          category: string
          compare_at_price?: number | null
          created_at?: string
          currency?: string
          description?: string
          id?: string
          images?: Json
          in_stock?: boolean
          is_live?: boolean
          is_new?: boolean
          is_trending?: boolean
          name: string
          og_image?: string | null
          price: number
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          specs?: Json
          tags?: Json
          updated_at?: string
          variants?: Json
        }
        Update: {
          brand?: string
          category?: string
          compare_at_price?: number | null
          created_at?: string
          currency?: string
          description?: string
          id?: string
          images?: Json
          in_stock?: boolean
          is_live?: boolean
          is_new?: boolean
          is_trending?: boolean
          name?: string
          og_image?: string | null
          price?: number
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          specs?: Json
          tags?: Json
          updated_at?: string
          variants?: Json
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          email: string
          id: string
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email: string
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_content: {
        Row: {
          content_key: string
          content_type: string
          content_value: string
          created_at: string
          id: string
          section: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          content_key: string
          content_type?: string
          content_value?: string
          created_at?: string
          id?: string
          section: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          content_key?: string
          content_type?: string
          content_value?: string
          created_at?: string
          id?: string
          section?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          granted_by: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          granted_by?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          granted_by?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      analytics_engagement: {
        Args: { _from: string; _to: string; _workspace?: string }
        Returns: {
          click_rate: number
          messages_clicked: number
          messages_opened: number
          messages_sent: number
          new_contacts: number
          open_rate: number
          total_contacts: number
        }[]
      }
      analytics_funnel: {
        Args: { _from: string; _to: string; _workspace?: string }
        Returns: {
          buyers: number
          contacts_created: number
          identified: number
          visitors: number
        }[]
      }
      analytics_revenue: {
        Args: { _from: string; _to: string; _workspace?: string }
        Returns: {
          avg_order_value: number
          paying_customers: number
          total_orders: number
          total_revenue: number
          total_tickets: number
        }[]
      }
      analytics_sources: {
        Args: { _from: string; _limit?: number; _to: string }
        Returns: {
          kind: string
          source: string
          visits: number
        }[]
      }
      analytics_top_pages: {
        Args: {
          _from: string
          _limit?: number
          _to: string
          _workspace?: string
        }
        Returns: {
          path: string
          views: number
          visitors: number
        }[]
      }
      analytics_traffic: {
        Args: { _from: string; _to: string; _workspace?: string }
        Returns: {
          identified_visitors: number
          pageviews: number
          sessions: number
          unique_visitors: number
        }[]
      }
      analytics_traffic_series: {
        Args: { _from: string; _to: string; _workspace?: string }
        Returns: {
          day: string
          pageviews: number
          sessions: number
          unique_visitors: number
        }[]
      }
      can_write_workspace: {
        Args: { _user_id: string; _workspace: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_workspace_access: {
        Args: { _user_id: string; _workspace: string }
        Returns: boolean
      }
      is_master_admin: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role:
        | "master_admin"
        | "brands_admin"
        | "brands_editor"
        | "encounter_admin"
        | "encounter_editor"
        | "editions_admin"
        | "editions_editor"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "master_admin",
        "brands_admin",
        "brands_editor",
        "encounter_admin",
        "encounter_editor",
        "editions_admin",
        "editions_editor",
      ],
    },
  },
} as const
