import { useState, useEffect } from 'react'
import { supabase } from "@/integrations/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Loader2, Trash2, Copy } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"

interface ApiKey {
    id: string
    name: string
    key_hash: string
    status: 'active' | 'revoked'
    created_at: string
    last_used_at: string | null
}

export default function DeveloperKeys() {
    const [keys, setKeys] = useState<ApiKey[]>([])
    const [loading, setLoading] = useState(true)
    const [newKeyName, setNewKeyName] = useState('')
    const [generatedKey, setGeneratedKey] = useState<string | null>(null)
    const [creating, setCreating] = useState(false)
    const { toast } = useToast()

    useEffect(() => {
        fetchKeys()
    }, [])

    async function fetchKeys() {
        const { data, error } = await supabase
            .from('api_keys')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            toast({
                title: "Error fetching keys",
                description: error.message,
                variant: "destructive"
            })
        } else {
            setKeys(data || [])
        }
        setLoading(false)
    }

    async function createKey() {
        if (!newKeyName.trim()) return

        setCreating(true)
        // Generate a random key client-side
        const randomPart = Array.from(crypto.getRandomValues(new Uint8Array(24)))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('')
        const newKey = `sk_live_${randomPart}`

        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            toast({ title: "Error", description: "You must be logged in", variant: "destructive" })
            setCreating(false)
            return
        }

        // Hash it before sending to DB
        const keyHashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(newKey))
        const keyHash = Array.from(new Uint8Array(keyHashBuffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('')

        const { data, error } = await supabase
            .from('api_keys')
            .insert({
                user_id: user.id,
                name: newKeyName,
                key_hash: keyHash,
                status: 'active'
            })
            .select()
            .single()

        if (error) {
            toast({
                title: "Error creating key",
                description: error.message,
                variant: "destructive"
            })
        } else {
            setKeys([data, ...keys])
            setGeneratedKey(newKey)
            setNewKeyName('')
            toast({
                title: "API Key Created",
                description: "Copy your key now. You won't see it again.",
            })
        }
        setCreating(false)
    }

    async function revokeKey(id: string) {
        const { error } = await supabase
            .from('api_keys')
            .update({ status: 'revoked' })
            .eq('id', id)

        if (error) {
            toast({
                title: "Error revoking key",
                description: error.message,
                variant: "destructive"
            })
        } else {
            setKeys(keys.map(k => k.id === id ? { ...k, status: 'revoked' } : k))
            toast({
                title: "Key Revoked",
                description: "This API key can no longer be used.",
            })
        }
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">API Keys</h1>
                <p className="text-muted-foreground">Manage your secret keys for accessing the Wizang API.</p>
            </div>

            {generatedKey && (
                <Card className="border-green-500 bg-green-50 dark:bg-green-950/20">
                    <CardHeader>
                        <CardTitle className="text-green-700 dark:text-green-400">New API Key Generated</CardTitle>
                        <CardDescription>
                            Please copy this key immediately. For security, it will not be shown again.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center gap-4">
                        <code className="flex-1 p-3 bg-background rounded border font-mono text-sm break-all">
                            {generatedKey}
                        </code>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => {
                                navigator.clipboard.writeText(generatedKey)
                                toast({ title: "Copied to clipboard" })
                            }}
                        >
                            <Copy className="w-4 h-4" />
                        </Button>
                    </CardContent>
                </Card>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Create New Key</CardTitle>
                    <CardDescription>Generate a new secret key for your application.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex gap-4 items-end">
                        <div className="grid w-full max-w-sm items-center gap-1.5">
                            <Label htmlFor="keyName">Key Name</Label>
                            <Input
                                type="text"
                                id="keyName"
                                placeholder="e.g. Production App"
                                value={newKeyName}
                                onChange={(e) => setNewKeyName(e.target.value)}
                            />
                        </div>
                        <Button onClick={createKey} disabled={creating || !newKeyName.trim()}>
                            {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Generate Key
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Your Keys</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center p-8">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : keys.length === 0 ? (
                        <div className="text-center p-8 text-muted-foreground">
                            No API keys found. Create one to get started.
                        </div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Created</TableHead>
                                    <TableHead>Last Used</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {keys.map((key) => (
                                    <TableRow key={key.id}>
                                        <TableCell className="font-medium">{key.name}</TableCell>
                                        <TableCell>
                                            <Badge variant={key.status === 'active' ? 'default' : 'destructive'}>
                                                {key.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{new Date(key.created_at).toLocaleDateString()}</TableCell>
                                        <TableCell>
                                            {key.last_used_at ? new Date(key.last_used_at).toLocaleDateString() : 'Never'}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {key.status === 'active' && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                                    onClick={() => revokeKey(key.id)}
                                                >
                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                    Revoke
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
