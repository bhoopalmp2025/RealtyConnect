import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Navigation from "@/components/navigation";
import AgentCard from "@/components/agent-card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { User } from "@shared/schema";
import { Search, Users } from "lucide-react";

export default function Agents() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("sales");

  const { data: agents = [], isLoading } = useQuery<User[]>({
    queryKey: ["/api/agents"],
  });

  const filteredAgents = agents.filter(agent => {
    const fullName = `${agent.firstName || ''} ${agent.lastName || ''}`.toLowerCase();
    const email = (agent.email || '').toLowerCase();
    const specialty = (agent.agentSpecialty || '').toLowerCase();
    const search = searchTerm.toLowerCase();
    
    return fullName.includes(search) || 
           email.includes(search) || 
           specialty.includes(search);
  });

  const sortedAgents = [...filteredAgents].sort((a, b) => {
    switch (sortBy) {
      case 'sales':
        return (b.salesCount || 0) - (a.salesCount || 0);
      case 'rating':
        return parseFloat(b.rating || '0') - parseFloat(a.rating || '0');
      case 'name':
        const nameA = `${a.firstName || ''} ${a.lastName || ''}`.trim() || a.email || '';
        const nameB = `${b.firstName || ''} ${b.lastName || ''}`.trim() || b.email || '';
        return nameA.localeCompare(nameB);
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-dark-gray mb-4">Our Agents</h1>
          <p className="text-neutral-gray text-lg mb-6">
            Meet our experienced real estate professionals ready to help you find your dream home.
          </p>
          
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-neutral-gray" />
              <Input
                type="text"
                placeholder="Search agents by name, email, or specialty..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sales">Most Sales</SelectItem>
                <SelectItem value="rating">Highest Rated</SelectItem>
                <SelectItem value="name">Name (A-Z)</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results Header */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-neutral-gray">
            {isLoading ? 'Loading...' : `${filteredAgents.length} agents found`}
          </p>
        </div>

        {/* Agents Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-lg p-6">
                <Skeleton className="w-24 h-24 rounded-full mx-auto mb-4" />
                <Skeleton className="h-4 w-3/4 mx-auto mb-2" />
                <Skeleton className="h-3 w-1/2 mx-auto mb-4" />
                <Skeleton className="h-8 w-full mb-2" />
                <Skeleton className="h-8 w-full" />
              </div>
            ))}
          </div>
        ) : agents.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-dark-gray mb-2">No Agents Found</h3>
            <p className="text-neutral-gray">
              No real estate agents are currently available. Please check back later.
            </p>
          </div>
        ) : filteredAgents.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-dark-gray mb-2">No Agents Match Your Search</h3>
            <p className="text-neutral-gray mb-4">
              Try adjusting your search criteria or browse all available agents.
            </p>
            <button
              onClick={() => setSearchTerm("")}
              className="text-primary-blue hover:text-secondary-blue font-medium"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sortedAgents.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        )}

        {/* Call to Action */}
        <div className="mt-16 bg-primary-blue rounded-lg p-8 text-center text-white">
          <h2 className="text-2xl font-bold mb-4">Ready to Work with Our Team?</h2>
          <p className="text-blue-100 mb-6">
            Our experienced agents are here to help you buy, sell, or rent your next property.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/api/login"
              className="bg-white text-primary-blue px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition"
            >
              Get Started Today
            </a>
            <a
              href="tel:(555) 123-REAL"
              className="border border-white text-white px-6 py-3 rounded-lg font-medium hover:bg-white hover:text-primary-blue transition"
            >
              Call (555) 123-REAL
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
