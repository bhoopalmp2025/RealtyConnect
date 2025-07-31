import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import Navigation from "@/components/navigation";
import SearchForm from "@/components/search-form";
import PropertyCard from "@/components/property-card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Property } from "@shared/schema";
import { Grid, List, SlidersHorizontal } from "lucide-react";

export default function Properties() {
  const [location] = useLocation();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("newest");
  const [filters, setFilters] = useState<any>({});

  // Parse URL parameters on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlFilters: any = {};
    
    if (params.get('location')) urlFilters.location = params.get('location');
    if (params.get('propertyType')) urlFilters.propertyType = params.get('propertyType');
    if (params.get('priceRange')) {
      const [min, max] = params.get('priceRange')!.split('-');
      urlFilters.minPrice = parseInt(min);
      if (max !== '99999999') urlFilters.maxPrice = parseInt(max);
    }
    if (params.get('bedrooms')) urlFilters.bedrooms = parseInt(params.get('bedrooms')!);
    if (params.get('bathrooms')) urlFilters.bathrooms = parseInt(params.get('bathrooms')!);
    if (params.get('listingType')) urlFilters.listingType = params.get('listingType');
    
    setFilters(urlFilters);
  }, [location]);

  const { data: properties = [], isLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, value.toString());
        }
      });
      params.append('limit', '50');
      
      const response = await fetch(`/api/properties?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch properties');
      return response.json();
    },
  });

  const handleSearch = (newFilters: any) => {
    setFilters(newFilters);
    
    // Update URL
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) params.append(key, value as string);
    });
    
    const newUrl = params.toString() ? `/properties?${params.toString()}` : '/properties';
    window.history.pushState({}, '', newUrl);
  };

  const sortedProperties = [...properties].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return parseFloat(a.price) - parseFloat(b.price);
      case 'price-high':
        return parseFloat(b.price) - parseFloat(a.price);
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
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
          <h1 className="text-3xl font-bold text-dark-gray mb-4">Properties</h1>
          <SearchForm onSearch={handleSearch} />
        </div>

        {/* Results Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="flex items-center gap-4">
            <p className="text-neutral-gray">
              {isLoading ? 'Loading...' : `${properties.length} properties found`}
            </p>
            
            {Object.keys(filters).length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilters({});
                  window.history.pushState({}, '', '/properties');
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>
          
          <div className="flex items-center gap-4">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
            
            <div className="flex border rounded-lg">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="rounded-r-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Active Filters */}
        {Object.keys(filters).length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {Object.entries(filters).map(([key, value]) => (
              <span
                key={key}
                className="bg-primary-blue text-white px-3 py-1 rounded-full text-sm flex items-center gap-2"
              >
                {key}: {value}
                <button
                  onClick={() => {
                    const newFilters = { ...filters };
                    delete newFilters[key];
                    setFilters(newFilters);
                  }}
                  className="hover:bg-white hover:bg-opacity-20 rounded-full p-1"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Properties Grid/List */}
        {isLoading ? (
          <div className={viewMode === "grid" 
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
            : "space-y-6"
          }>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-lg shadow-lg p-6">
                <Skeleton className="w-full h-48 mb-4" />
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-4" />
                <Skeleton className="h-8 w-full" />
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <SlidersHorizontal className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-dark-gray mb-2">No Properties Found</h3>
            <p className="text-neutral-gray mb-4">
              Try adjusting your search filters or browse all available properties.
            </p>
            <Button onClick={() => setFilters({})}>
              Clear All Filters
            </Button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {sortedProperties.map((property) => (
              <div key={property.id} className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className="md:flex">
                  <div className="md:w-1/3">
                    {property.images && property.images.length > 0 ? (
                      <img
                        src={property.images[0]}
                        alt={property.title}
                        className="w-full h-48 md:h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-48 md:h-full bg-gray-200 flex items-center justify-center">
                        <span className="text-gray-500">No Image</span>
                      </div>
                    )}
                  </div>
                  <div className="md:w-2/3 p-6">
                    <div className="flex justify-between items-start mb-3">
                      <span className={`px-2 py-1 rounded-lg text-sm font-medium ${
                        property.listingType === "sale" 
                          ? "bg-green-100 text-green-800" 
                          : "bg-blue-100 text-blue-800"
                      }`}>
                        {property.listingType === "sale" ? "For Sale" : "For Rent"}
                      </span>
                      <span className="text-2xl font-bold text-primary-blue">
                        ${parseFloat(property.price).toLocaleString()}
                        {property.listingType === "rent" && "/mo"}
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-dark-gray mb-2">
                      {property.title}
                    </h3>
                    
                    <p className="text-neutral-gray mb-4">
                      {property.address}, {property.city}, {property.state}
                    </p>
                    
                    <div className="flex space-x-4 text-sm text-neutral-gray mb-4">
                      {property.bedrooms && (
                        <span>{property.bedrooms} beds</span>
                      )}
                      {property.bathrooms && (
                        <span>{property.bathrooms} baths</span>
                      )}
                      {property.squareFeet && (
                        <span>{property.squareFeet.toLocaleString()} sqft</span>
                      )}
                    </div>
                    
                    {property.description && (
                      <p className="text-neutral-gray text-sm mb-4 line-clamp-2">
                        {property.description}
                      </p>
                    )}
                    
                    <Button className="btn-primary">
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
