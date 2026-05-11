'use client';

import { useEffect, useState } from 'react';
import { CreditCard, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface PaymentSetting {
  id: string;
  gateway: string;
  isEnabled: boolean;
  apiKey: string | null;
  secretKey: string | null;
}

const gatewayLabels: Record<string, string> = {
  razorpay: 'Razorpay',
  cashfree: 'Cashfree',
  stripe: 'Stripe',
  cod: 'Cash on Delivery',
};

export default function AdminPaymentsPage() {
  const [settings, setSettings] = useState<PaymentSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [formStates, setFormStates] = useState<Record<string, { apiKey: string; secretKey: string; isEnabled: boolean }>>({});

  useEffect(() => {
    fetch('/api/admin/payment-settings')
      .then((r) => r.json())
      .then((d) => {
        setSettings(d.settings || []);
        const states: Record<string, { apiKey: string; secretKey: string; isEnabled: boolean }> = {};
        for (const s of d.settings || []) {
          states[s.gateway] = { apiKey: s.apiKey || '', secretKey: s.secretKey || '', isEnabled: s.isEnabled };
        }
        // Ensure all gateways exist
        for (const gw of ['razorpay', 'cashfree', 'stripe', 'cod']) {
          if (!states[gw]) states[gw] = { apiKey: '', secretKey: '', isEnabled: false };
        }
        setFormStates(states);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (gateway: string) => {
    const state = formStates[gateway];
    try {
      const res = await fetch('/api/admin/payment-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gateway, ...state }),
      });
      if (res.ok) toast.success(`${gatewayLabels[gateway] || gateway} settings saved`);
      else toast.error('Failed to save');
    } catch { toast.error('Something went wrong'); }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2"><CreditCard className="h-8 w-8 text-[var(--gold)]" /> Payment Settings</h1>

      <div className="grid gap-6 md:grid-cols-2">
        {Object.entries(formStates).map(([gateway, state]) => (
          <Card key={gateway}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-[var(--gold)]" />
                  {gatewayLabels[gateway] || gateway}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Label htmlFor={`enable-${gateway}`} className="text-sm">
                    {state.isEnabled ? 'Enabled' : 'Disabled'}
                  </Label>
                  <Switch
                    id={`enable-${gateway}`}
                    checked={state.isEnabled}
                    onCheckedChange={(v) => setFormStates({ ...formStates, [gateway]: { ...state, isEnabled: v } })}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {gateway !== 'cod' && (
                <>
                  <div className="space-y-2">
                    <Label>API Key</Label>
                    <Input
                      type="password"
                      value={state.apiKey}
                      onChange={(e) => setFormStates({ ...formStates, [gateway]: { ...state, apiKey: e.target.value } })}
                      placeholder="Enter API key"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Secret Key</Label>
                    <Input
                      type="password"
                      value={state.secretKey}
                      onChange={(e) => setFormStates({ ...formStates, [gateway]: { ...state, secretKey: e.target.value } })}
                      placeholder="Enter secret key"
                    />
                  </div>
                </>
              )}
              <Button onClick={() => handleSave(gateway)} className="w-full bg-[var(--gold)] text-[var(--gold-foreground)] hover:bg-[var(--gold)]/90">
                Save Settings
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
