import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Property } from "@shared/schema";
import { Bed, Bath, Square, MapPin } from "lucide-react";
import { Link } from "wouter";

interface PropertyCardProps {
  property: Property;
}

export default function PropertyCard({ property }: PropertyCardProps) {
  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    if (property.listingType === "rent") {
      return `$${num.toLocaleString()}/mo`;
    }
    return `$${num.toLocaleString()}`;
  };

  const getStatusColor = (listingType: string) => {
    return listingType === "sale" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800";
  };

  const getStatusText = (listingType: string) => {
    return listingType === "sale" ? "For Sale" : "For Rent";
  };

  return (
    <Card className="bg-white rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
      <div className="relative">
        {property.images && property.images.length > 0 ? (
          <img
            src={property.images[0]}
            alt={property.title}
            className="w-full h-48 object-cover"
          />
        ) : (
          <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
            <span className="text-gray-500">No Image</span>
          </div>
        )}
        {property.featured && (
          <Badge className="absolute top-3 left-3 bg-yellow-100 text-yellow-800">
            Featured
          </Badge>
        )}
      </div>
      
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-3">
          <Badge className={getStatusColor(property.listingType)}>
            {getStatusText(property.listingType)}
          </Badge>
          <span className="text-2xl font-bold text-primary-blue">
            {formatPrice(property.price)}
          </span>
        </div>
        
        <h3 className="text-xl font-semibold text-dark-gray mb-2 line-clamp-2">
          {property.title}
        </h3>
        
        <div className="flex items-center text-neutral-gray mb-3">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="text-sm line-clamp-1">
            {property.address}, {property.city}, {property.state}
          </span>
        </div>
        
        <div className="flex space-x-4 text-sm text-neutral-gray mb-4">
          {property.bedrooms && (
            <span className="flex items-center">
              <Bed className="h-4 w-4 mr-1" />
              {property.bedrooms} beds
            </span>
          )}
          {property.bathrooms && (
            <span className="flex items-center">
              <Bath className="h-4 w-4 mr-1" />
              {property.bathrooms} baths
            </span>
          )}
          {property.squareFeet && (
            <span className="flex items-center">
              <Square className="h-4 w-4 mr-1" />
              {property.squareFeet.toLocaleString()} sqft
            </span>
          )}
        </div>
        
        <Link href={`/properties/${property.id}`}>
          <Button className="w-full btn-primary">
            View Details
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
