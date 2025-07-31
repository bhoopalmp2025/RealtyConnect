import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User } from "@shared/schema";
import { Home, Star, Phone, Mail } from "lucide-react";
import { Link } from "wouter";

interface AgentCardProps {
  agent: User;
}

export default function AgentCard({ agent }: AgentCardProps) {
  const fullName = `${agent.firstName || ''} ${agent.lastName || ''}`.trim() || agent.email;
  
  return (
    <Card className="bg-white rounded-lg shadow-lg p-6 text-center hover:shadow-xl transition-shadow">
      <div className="mb-4">
        {agent.profileImageUrl ? (
          <img
            src={agent.profileImageUrl}
            alt={fullName}
            className="w-24 h-24 rounded-full mx-auto object-cover"
          />
        ) : (
          <div className="w-24 h-24 rounded-full mx-auto bg-gray-200 flex items-center justify-center">
            <span className="text-gray-500 text-lg font-semibold">
              {(agent.firstName?.[0] || agent.email?.[0] || '?').toUpperCase()}
            </span>
          </div>
        )}
      </div>
      
      <h3 className="text-lg font-semibold text-dark-gray mb-1">
        {fullName}
      </h3>
      
      <p className="text-primary-blue text-sm mb-3">
        {agent.agentSpecialty || "Real Estate Agent"}
      </p>
      
      <div className="text-sm text-neutral-gray mb-4 space-y-1">
        <div className="flex items-center justify-center">
          <Home className="h-4 w-4 mr-1" />
          <span>{agent.salesCount || 0} Sales</span>
        </div>
        <div className="flex items-center justify-center">
          <Star className="h-4 w-4 mr-1" />
          <span>{agent.rating || "0.0"} Rating</span>
        </div>
      </div>
      
      <div className="space-y-2">
        <Link href={`/agents/${agent.id}`}>
          <Button variant="outline" size="sm" className="w-full">
            View Profile
          </Button>
        </Link>
        
        <div className="flex gap-2">
          {agent.phone && (
            <Button variant="ghost" size="sm" className="flex-1">
              <Phone className="h-4 w-4" />
            </Button>
          )}
          {agent.email && (
            <Button variant="ghost" size="sm" className="flex-1">
              <Mail className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
