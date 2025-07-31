import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useRoute } from "wouter";
import Navigation from "@/components/navigation";
import AppointmentForm from "@/components/appointment-form";
import ContactForm from "@/components/contact-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Property, User } from "@shared/schema";
import { 
  Bed, 
  Bath, 
  Square, 
  MapPin, 
  Calendar, 
  Phone, 
  Mail, 
  ChevronLeft, 
  ChevronRight,
  Home,
  Car,
  Building
} from "lucide-react";
import { Link } from "wouter";

export default function PropertyDetail() {
  const [, params] = useRoute("/properties/:id");
  const propertyId = params?.id;
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);

  const { data: property, isLoading } = useQuery<Property & { agent?: User }>({
    queryKey: ["/api/properties", propertyId],
    queryFn: async () => {
      const response = await fetch(`/api/properties/${propertyId}`);
      if (!response.ok) throw new Error('Property not found');
      return response.json();
    },
    enabled: !!propertyId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Skeleton className="w-full h-96 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold text-dark-gray mb-4">Property Not Found</h1>
            <p className="text-neutral-gray mb-6">
              The property you're looking for doesn't exist or has been removed.
            </p>
            <Link href="/properties">
              <Button className="btn-primary">Browse Properties</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    if (property.listingType === "rent") {
      return `$${num.toLocaleString()}/mo`;
    }
    return `$${num.toLocaleString()}`;
  };

  const nextImage = () => {
    if (property.images && property.images.length > 1) {
      setCurrentImageIndex((prev) => 
        prev === property.images!.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (property.images && property.images.length > 1) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? property.images!.length - 1 : prev - 1
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link href="/properties">
            <Button variant="ghost" className="text-primary-blue hover:text-secondary-blue">
              <ChevronLeft className="h-4 w-4 mr-2" />
              Back to Properties
            </Button>
          </Link>
        </div>

        {/* Image Gallery */}
        <div className="relative mb-8">
          {property.images && property.images.length > 0 ? (
            <div className="relative">
              <img
                src={property.images[currentImageIndex]}
                alt={property.title}
                className="w-full h-96 object-cover rounded-lg"
              />
              
              {property.images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full p-2 shadow-lg transition"
                  >
                    <ChevronLeft className="h-6 w-6 text-dark-gray" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full p-2 shadow-lg transition"
                  >
                    <ChevronRight className="h-6 w-6 text-dark-gray" />
                  </button>
                  
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                    {property.images.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`w-3 h-3 rounded-full transition ${
                          index === currentImageIndex
                            ? 'bg-white'
                            : 'bg-white bg-opacity-50 hover:bg-opacity-75'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
              
              {property.featured && (
                <Badge className="absolute top-4 left-4 bg-yellow-100 text-yellow-800">
                  Featured
                </Badge>
              )}
            </div>
          ) : (
            <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
              <span className="text-gray-500 text-lg">No Images Available</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Property Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Badge className={
                  property.listingType === "sale" 
                    ? "bg-green-100 text-green-800" 
                    : "bg-blue-100 text-blue-800"
                }>
                  {property.listingType === "sale" ? "For Sale" : "For Rent"}
                </Badge>
                <span className="text-3xl font-bold text-primary-blue">
                  {formatPrice(property.price)}
                </span>
              </div>
              
              <h1 className="text-3xl font-bold text-dark-gray mb-3">
                {property.title}
              </h1>
              
              <div className="flex items-center text-neutral-gray mb-6">
                <MapPin className="h-5 w-5 mr-2" />
                <span>{property.address}, {property.city}, {property.state} {property.zipCode}</span>
              </div>
            </div>

            {/* Property Stats */}
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {property.bedrooms && (
                    <div className="text-center">
                      <Bed className="h-8 w-8 text-primary-blue mx-auto mb-2" />
                      <p className="text-2xl font-bold text-dark-gray">{property.bedrooms}</p>
                      <p className="text-sm text-neutral-gray">Bedrooms</p>
                    </div>
                  )}
                  {property.bathrooms && (
                    <div className="text-center">
                      <Bath className="h-8 w-8 text-primary-blue mx-auto mb-2" />
                      <p className="text-2xl font-bold text-dark-gray">{property.bathrooms}</p>
                      <p className="text-sm text-neutral-gray">Bathrooms</p>
                    </div>
                  )}
                  {property.squareFeet && (
                    <div className="text-center">
                      <Square className="h-8 w-8 text-primary-blue mx-auto mb-2" />
                      <p className="text-2xl font-bold text-dark-gray">{property.squareFeet.toLocaleString()}</p>
                      <p className="text-sm text-neutral-gray">Square Feet</p>
                    </div>
                  )}
                  {property.parking && (
                    <div className="text-center">
                      <Car className="h-8 w-8 text-primary-blue mx-auto mb-2" />
                      <p className="text-2xl font-bold text-dark-gray">{property.parking}</p>
                      <p className="text-sm text-neutral-gray">Parking</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Property Details */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold text-dark-gray mb-4">Property Details</h2>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-neutral-gray">Property Type</p>
                    <p className="font-medium capitalize">{property.propertyType}</p>
                  </div>
                  {property.yearBuilt && (
                    <div>
                      <p className="text-neutral-gray">Year Built</p>
                      <p className="font-medium">{property.yearBuilt}</p>
                    </div>
                  )}
                  {property.lotSize && (
                    <div>
                      <p className="text-neutral-gray">Lot Size</p>
                      <p className="font-medium">{property.lotSize} acres</p>
                    </div>
                  )}
                  <div>
                    <p className="text-neutral-gray">Status</p>
                    <p className="font-medium capitalize">{property.status}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Description */}
            {property.description && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold text-dark-gray mb-4">Description</h2>
                  <p className="text-neutral-gray leading-relaxed">{property.description}</p>
                </CardContent>
              </Card>
            )}

            {/* Amenities */}
            {property.amenities && property.amenities.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="text-xl font-semibold text-dark-gray mb-4">Amenities</h2>
                  <div className="flex flex-wrap gap-2">
                    {property.amenities.map((amenity, index) => (
                      <Badge key={index} variant="secondary" className="bg-light-blue text-primary-blue">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Agent Info */}
            {property.agent && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-dark-gray mb-4">Listed by</h3>
                  <div className="flex items-center space-x-3 mb-4">
                    {property.agent.profileImageUrl ? (
                      <img
                        src={property.agent.profileImageUrl}
                        alt={`${property.agent.firstName} ${property.agent.lastName}`}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                        <span className="text-dark-gray font-semibold">
                          {property.agent.firstName?.[0] || property.agent.email?.[0] || '?'}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-dark-gray">
                        {`${property.agent.firstName || ''} ${property.agent.lastName || ''}`.trim() || property.agent.email}
                      </p>
                      <p className="text-sm text-neutral-gray">
                        {property.agent.agentSpecialty || "Real Estate Agent"}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    {property.agent.phone && (
                      <div className="flex items-center text-sm text-neutral-gray">
                        <Phone className="h-4 w-4 mr-2" />
                        <span>{property.agent.phone}</span>
                      </div>
                    )}
                    {property.agent.email && (
                      <div className="flex items-center text-sm text-neutral-gray">
                        <Mail className="h-4 w-4 mr-2" />
                        <span>{property.agent.email}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-xs text-center mb-4">
                    <div>
                      <p className="font-semibold text-dark-gray">{property.agent.salesCount || 0}</p>
                      <p className="text-neutral-gray">Sales</p>
                    </div>
                    <div>
                      <p className="font-semibold text-dark-gray">{property.agent.rating || "0.0"}</p>
                      <p className="text-neutral-gray">Rating</p>
                    </div>
                  </div>
                  
                  <Link href={`/agents/${property.agent.id}`}>
                    <Button variant="outline" className="w-full mb-2">
                      View Profile
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}

            {/* Schedule Viewing */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-dark-gray mb-4">Schedule a Viewing</h3>
                <p className="text-sm text-neutral-gray mb-4">
                  Interested in this property? Schedule a viewing with our agent.
                </p>
                <Button 
                  className="w-full btn-primary mb-2"
                  onClick={() => setShowAppointmentForm(true)}
                  disabled={!property.agent}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Viewing
                </Button>
                {!property.agent && (
                  <p className="text-xs text-neutral-gray text-center">
                    Agent information not available
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Contact Form */}
            <ContactForm 
              propertyId={property.id}
              agentId={property.agent?.id}
              title="Inquire About This Property"
              className="shadow-lg"
            />
          </div>
        </div>
      </div>

      {/* Appointment Form Modal */}
      {property.agent && (
        <AppointmentForm
          propertyId={property.id}
          agentId={property.agent.id}
          isOpen={showAppointmentForm}
          onOpenChange={setShowAppointmentForm}
        />
      )}
    </div>
  );
}
