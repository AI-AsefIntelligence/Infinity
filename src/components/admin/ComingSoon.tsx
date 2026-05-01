import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Construction } from 'lucide-react';

interface ComingSoonProps {
  title: string;
  description: string;
  phase?: string;
}

export const ComingSoon = ({ title, description, phase = 'a later phase' }: ComingSoonProps) => (
  <div>
    <h1 className="text-2xl font-bold mb-1">{title}</h1>
    <p className="text-muted-foreground mb-6">{description}</p>
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Construction className="w-5 h-5 text-muted-foreground" />
          Ships in {phase}
        </CardTitle>
        <CardDescription>
          This feature is part of the multi-phase Master Portal build. The route and
          access control are wired up; the UI lands in the next phase.
        </CardDescription>
      </CardHeader>
    </Card>
  </div>
);

export default ComingSoon;
