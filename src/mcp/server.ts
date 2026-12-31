// What the MCP server can do: three tools that read. Everything they say comes from data.json, which `pnpm build` makes from the docs.
import { McpServer } from '@modelcontextprotocol/server'
import { z } from 'zod'

import data from './data.json'
import { nameOf, near, search, type Component } from './find'

const COUNT = data.components.length
const byName = new Map(data.components.map((c) => [c.name, c]))
const TOPICS = ['setup', 'scenes', 'material', 'rules'] as const

// These words are for a model that may never have heard of HyperGlass, so they say what it is.
const INSTRUCTIONS = `Neoteric UI is a free, open source library of ${COUNT} glass components for React, called HyperGlass: surfaces that bend and blur a backdrop, the look also known as liquid glass or glassmorphism. They are installed as source files with the shadcn CLI, not as an npm package. Use these tools when someone wants glass, frosted or see-through surfaces in a React app, or when a project has a components/neoteric folder. First neoteric_search_components, then neoteric_get_component for each component you will use. The files come from the command it gives: their look depends on exact numbers. The components work inside one GlassScene for the whole page.`
const NEXT = 'Next: neoteric_get_component with one of these names.'

const line = (c: Component) => `- \`${c.name}\` (${c.kind}): ${c.summary}${c.known ? ` Also called: ${c.known.toLowerCase()}.` : ''}`
const say = (text: string) => ({ content: [{ type: 'text' as const, text }] })
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }

/** A new one for every request: nothing is kept between them. */
export function createServer() {
  const server = new McpServer(
    { name: 'neoteric-ui', title: 'Neoteric UI: HyperGlass components for React', version: data.version, websiteUrl: data.site },
    { instructions: INSTRUCTIONS, capabilities: { tools: { listChanged: false } } },
  )

  server.registerTool(
    'neoteric_search_components',
    {
      title: 'Find Neoteric UI components',
      description: `Find components in Neoteric UI, a library of glass components for React (frosted, see-through surfaces, the look also called liquid glass or glassmorphism). Give a few words for what the component should do, such as "dock", "date picker" or "toast". Returns names with one line each. Leave the query empty to list all ${COUNT}, or all of one kind. The names go into neoteric_get_component.`,
      inputSchema: z.object({
        query: z.string().max(200).default('').describe('What the component should do, in a few words: "command palette", "slider", "file upload". Empty lists everything.'),
        kind: z.enum(data.kinds as [string, ...string[]]).optional().describe('Only this kind of component.'),
        limit: z.number().int().min(1).max(25).default(8).describe('How many to return when there is a query.'),
      }),
      annotations,
    },
    async ({ query, kind, limit }) => {
      const { all, found, more } = search(query, kind, limit)
      if (all) return say([`Neoteric UI has ${found.length} components${kind ? ` of the kind ${kind}` : ''}:`, ...found.map(line), '', NEXT].join('\n'))
      if (!found.length) return say(`Nothing in Neoteric UI matches "${query}"${kind ? ` in ${kind}` : ''}. Try one or two plain words for what it does, such as "menu" or "chart", or call again with an empty query to see all ${COUNT}. Kinds: ${data.kinds.join(', ')}.`)
      return say([`${found.length} of ${found.length + more} matches for "${query}":`, ...found.map(line), '', NEXT].join('\n'))
    },
  )

  server.registerTool(
    'neoteric_get_component',
    {
      title: 'Read a Neoteric UI component',
      description: 'Everything needed to use one Neoteric UI component: the install command, a working example, the scene it must be placed in, its props and keyboard use. Useful before writing code with the component, because its props are its own. Takes a name from neoteric_search_components, such as "glass-dock".',
      inputSchema: z.object({ name: z.string().min(1).max(80).describe('The name of the component, such as "glass-dock". "dock" and "GlassDock" are understood too.') }),
      annotations,
    },
    async ({ name }) => {
      const wanted = nameOf(name)
      const found = byName.get(wanted)
      if (found) return say(found.doc)
      const names = near(wanted)
      return { ...say(`Neoteric UI has no component called "${name}". ${names.length ? `Did you mean: ${names.join(', ')}?` : 'Nothing has a similar name.'} Use neoteric_search_components to find one by what it does.`), isError: true }
    },
  )

  server.registerTool(
    'neoteric_get_guide',
    {
      title: 'Read a Neoteric UI guide',
      description: 'A guide that holds for all Neoteric UI components. setup: install and first pane. scenes: the backdrop that the glass needs (GlassScene, GlassStage); read it when glass looks flat, grey or does not bend. material: the look (frost, tint, refraction, saturation), dark and light glass, readable text. rules: how the components fit together, from the one scene they share to styling and Next.js.',
      inputSchema: z.object({ topic: z.enum(TOPICS).describe('Which guide.') }),
      annotations,
    },
    async ({ topic }) => say(data.guides[topic]),
  )

  return server
}
