import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { turfApi, Turf } from '@/api/turf.api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { formatCurrency } from '@/utils/helpers';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/config/firebase';

const CITIES = [
  { id: 'city_lucknow_01', name: 'Lucknow' },
  { id: 'city_barabanki_02', name: 'Barabanki' }
];

export const TurfManagement = () => {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [editTurfId, setEditTurfId] = useState<string | null>(null);
  const [selectedImages, setSelectedImages] = useState<FileList | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  
  const initialFormState = {
    name: '',
    description: '',
    basePricePerHour: 1000,
    address: '',
    cityId: 'city_lucknow_01',
    sportTypes: 'Football, Cricket',
    turfType: 'Artificial Grass',
    groundSize: '60x40 ft',
    numberOfPlayers: '5v5',
    parking: false,
    washroom: false,
    lighting: false,
    drinkingWater: false,
    changingRoom: false,
    workingDays: 'Monday - Sunday',
    openingTime: '06:00',
    closingTime: '23:00',
    contactNumber: '',
    lat: '26.8467',
    lng: '80.9462',
  };

  const [formData, setFormData] = useState(initialFormState);

  const { data: response, isLoading } = useQuery({
    queryKey: ['ownerTurfs'],
    queryFn: () => turfApi.getMyTurfs(),
  });

  const turfs = response?.data || [];

  const handleEditClick = (turf: Turf) => {
    setEditTurfId(turf.id);
    setFormData({
      name: turf.name,
      description: turf.description,
      basePricePerHour: turf.basePricePerHour,
      address: turf.location.address,
      cityId: turf.location.cityId,
      sportTypes: turf.sportTypes?.join(', ') || 'Football',
      turfType: turf.turfType || 'Artificial Grass',
      groundSize: turf.groundSize || '',
      numberOfPlayers: turf.numberOfPlayers || '',
      parking: turf.amenities?.parking || false,
      washroom: turf.amenities?.washroom || false,
      lighting: turf.amenities?.lighting || false,
      drinkingWater: turf.amenities?.drinkingWater || false,
      changingRoom: turf.amenities?.changingRoom || false,
      workingDays: turf.workingDays?.join(', ') || 'Monday - Sunday',
      openingTime: turf.openingTime || '06:00',
      closingTime: turf.closingTime || '23:00',
      contactNumber: turf.contactNumber || '',
      lat: turf.location.coordinates.lat.toString(),
      lng: turf.location.coordinates.lng.toString(),
    });
    setIsCreating(true);
    window.scrollTo(0, 0);
  };

  const uploadImagesToFirebase = async (turfId: string): Promise<{ url: string, isPrimary: boolean }[]> => {
    if (!selectedImages || selectedImages.length === 0) return [];
    
    const uploadPromises = Array.from(selectedImages).map(async (file, index) => {
      const extension = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${extension}`;
      const storageRef = ref(storage, `turfs/${turfId}/images/${fileName}`);
      
      // Add a 15-second timeout for each upload to prevent hanging
      const uploadTask = uploadBytes(storageRef, file).then(async (snapshot) => {
        const url = await getDownloadURL(snapshot.ref);
        return { url, isPrimary: index === 0 };
      });

      const timeout = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Image upload timed out. This might be due to Firebase CORS settings or network issues.')), 15000);
      });

      return Promise.race([uploadTask, timeout]);
    });
    
    return Promise.all(uploadPromises);
  };

  const createMutation = useMutation({
    mutationFn: (data: Partial<Turf>) => turfApi.createTurf(data),
    onSuccess: async (res) => {
      let uploadSuccessful = true;
      if (selectedImages && selectedImages.length > 0) {
        setIsUploading(true);
        try {
          const uploadedImages = await uploadImagesToFirebase(res.data.id);
          await turfApi.updateTurf(res.data.id, { images: uploadedImages });
        } catch (error: any) {
          console.error("Image upload error:", error);
          toast.error(error.message || 'Turf created, but failed to upload some images.');
          uploadSuccessful = false;
        } finally {
          setIsUploading(false);
        }
      }
      
      queryClient.invalidateQueries({ queryKey: ['ownerTurfs'] });
      if (uploadSuccessful) {
        toast.success('Turf created successfully and pending verification!');
      }
      setIsCreating(false);
      setFormData(initialFormState);
      setSelectedImages(null);
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to create turf');
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: { id: string, payload: Partial<Turf> }) => turfApi.updateTurf(data.id, data.payload),
    onSuccess: async (res, variables) => {
      let uploadSuccessful = true;
      if (selectedImages && selectedImages.length > 0) {
        setIsUploading(true);
        try {
          const uploadedImages = await uploadImagesToFirebase(variables.id);
          await turfApi.updateTurf(variables.id, { images: uploadedImages });
        } catch (error: any) {
          console.error("Image upload error:", error);
          toast.error(error.message || 'Turf updated, but failed to upload some new images.');
          uploadSuccessful = false;
        } finally {
          setIsUploading(false);
        }
      }
      
      queryClient.invalidateQueries({ queryKey: ['ownerTurfs'] });
      if (uploadSuccessful) {
        toast.success('Turf updated successfully!');
      }
      setIsCreating(false);
      setEditTurfId(null);
      setFormData(initialFormState);
      setSelectedImages(null);
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to update turf');
    }
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate image selection on create
    if (!editTurfId && (!selectedImages || selectedImages.length === 0)) {
        toast.error('Please select at least one image for your turf.');
        return;
    }

    const payload: Partial<Turf> = {
      name: formData.name,
      description: formData.description,
      basePricePerHour: Number(formData.basePricePerHour),
      location: {
        address: formData.address,
        cityId: formData.cityId,
        coordinates: { lat: Number(formData.lat), lng: Number(formData.lng) }
      },
      facilities: [{ id: 'f1', name: 'General' }], // Compatibility
      sportTypes: formData.sportTypes.split(',').map(s => s.trim()).filter(Boolean),
      turfType: formData.turfType,
      groundSize: formData.groundSize,
      numberOfPlayers: formData.numberOfPlayers,
      amenities: {
        parking: formData.parking,
        washroom: formData.washroom,
        lighting: formData.lighting,
        drinkingWater: formData.drinkingWater,
        changingRoom: formData.changingRoom,
      },
      workingDays: formData.workingDays.split(',').map(s => s.trim()).filter(Boolean),
      openingTime: formData.openingTime,
      closingTime: formData.closingTime,
      contactNumber: formData.contactNumber,
      isActive: true,
    };

    if (!editTurfId) {
       payload.images = [{ url: 'https://placehold.co/800x600/e2e8f0/64748b?text=Uploading...', isPrimary: true }];
    }

    if (editTurfId) {
      updateMutation.mutate({ id: editTurfId, payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditTurfId(null);
    setFormData(initialFormState);
    setSelectedImages(null);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="h-8 w-64 bg-navy-100 animate-pulse rounded-lg mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="card h-80 animate-pulse border border-navy-100">
              <div className="h-40 bg-navy-100 rounded-t-2xl w-full" />
              <div className="p-5 space-y-4">
                <div className="h-5 w-3/4 bg-navy-100 rounded" />
                <div className="h-4 w-1/2 bg-navy-100 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const isSaving = createMutation.isPending || updateMutation.isPending || isUploading;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="md:flex md:items-center md:justify-between mb-8">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl md:text-3xl font-extrabold leading-7 text-navy-900 tracking-tight">
            Manage Turfs
          </h2>
          <p className="mt-2 text-sm text-navy-500">
            Add new turfs to your portfolio and manage your existing venues.
          </p>
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0">
          {!isCreating && (
            <button
              onClick={() => setIsCreating(true)}
              className="btn btn-primary shadow-md hover:shadow-lg transition-all flex items-center"
            >
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add New Turf
            </button>
          )}
        </div>
      </div>

      {isCreating && (
        <div className="card mb-10 overflow-hidden shadow-lg border border-primary-100 animate-slide-up">
          <div className="bg-primary-50 px-6 py-4 border-b border-primary-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-primary-900 flex items-center">
              <svg className="w-5 h-5 mr-2 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              {editTurfId ? 'Edit Turf Profile' : 'Create New Turf Profile'}
            </h3>
            <button 
              onClick={handleCancel}
              className="text-primary-400 hover:text-primary-600 transition-colors p-1"
              aria-label="Close form"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <form onSubmit={handleCreateSubmit} className="p-6 md:p-8">
            <div className="grid grid-cols-1 gap-y-6 gap-x-8 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Turf Name</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="input-field" placeholder="e.g. KickOff Arena 5v5" />
              </div>
              
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Description</label>
                <textarea required rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="input-field" placeholder="Describe your turf's surface, dimensions, and vibe." />
              </div>
              
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Base Price / Hour (₹)</label>
                <input type="number" required min="100" value={formData.basePricePerHour} onChange={(e) => setFormData({ ...formData, basePricePerHour: Number(e.target.value) })} className="input-field" />
              </div>
              
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-navy-700 mb-2">City</label>
                <select value={formData.cityId} onChange={(e) => setFormData({ ...formData, cityId: e.target.value })} className="input-field">
                  {CITIES.map(city => <option key={city.id} value={city.id}>{city.name}</option>)}
                </select>
              </div>
              
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Full Address</label>
                <input type="text" required value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className="input-field" placeholder="Complete street address" />
              </div>

              {/* Coordinates */}
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Latitude</label>
                <input type="text" required value={formData.lat} onChange={(e) => setFormData({ ...formData, lat: e.target.value })} className="input-field" placeholder="26.8467" />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Longitude</label>
                <input type="text" required value={formData.lng} onChange={(e) => setFormData({ ...formData, lng: e.target.value })} className="input-field" placeholder="80.9462" />
              </div>

              {/* Sports & Turf Info */}
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Sport Types (comma separated)</label>
                <input type="text" value={formData.sportTypes} onChange={(e) => setFormData({ ...formData, sportTypes: e.target.value })} className="input-field" placeholder="Football, Cricket" />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Turf Type</label>
                <input type="text" value={formData.turfType} onChange={(e) => setFormData({ ...formData, turfType: e.target.value })} className="input-field" placeholder="Artificial Grass" />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Ground Size</label>
                <input type="text" value={formData.groundSize} onChange={(e) => setFormData({ ...formData, groundSize: e.target.value })} className="input-field" placeholder="60x40 ft" />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Number of Players</label>
                <input type="text" value={formData.numberOfPlayers} onChange={(e) => setFormData({ ...formData, numberOfPlayers: e.target.value })} className="input-field" placeholder="5v5" />
              </div>

              {/* Times & Contact */}
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Working Days</label>
                <input type="text" value={formData.workingDays} onChange={(e) => setFormData({ ...formData, workingDays: e.target.value })} className="input-field" placeholder="Monday - Sunday" />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Contact Number</label>
                <input type="text" required value={formData.contactNumber} onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })} className="input-field" placeholder="+91 9999999999" />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Opening Time</label>
                <input type="time" required value={formData.openingTime} onChange={(e) => setFormData({ ...formData, openingTime: e.target.value })} className="input-field" />
              </div>
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Closing Time</label>
                <input type="time" required value={formData.closingTime} onChange={(e) => setFormData({ ...formData, closingTime: e.target.value })} className="input-field" />
              </div>

              {/* Amenities */}
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-navy-700 mb-3">Amenities</label>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center space-x-2"><input type="checkbox" checked={formData.parking} onChange={e => setFormData({...formData, parking: e.target.checked})} className="form-checkbox text-primary-600 rounded" /><span>Parking</span></label>
                  <label className="flex items-center space-x-2"><input type="checkbox" checked={formData.washroom} onChange={e => setFormData({...formData, washroom: e.target.checked})} className="form-checkbox text-primary-600 rounded" /><span>Washroom</span></label>
                  <label className="flex items-center space-x-2"><input type="checkbox" checked={formData.lighting} onChange={e => setFormData({...formData, lighting: e.target.checked})} className="form-checkbox text-primary-600 rounded" /><span>Lighting</span></label>
                  <label className="flex items-center space-x-2"><input type="checkbox" checked={formData.drinkingWater} onChange={e => setFormData({...formData, drinkingWater: e.target.checked})} className="form-checkbox text-primary-600 rounded" /><span>Drinking Water</span></label>
                  <label className="flex items-center space-x-2"><input type="checkbox" checked={formData.changingRoom} onChange={e => setFormData({...formData, changingRoom: e.target.checked})} className="form-checkbox text-primary-600 rounded" /><span>Changing Room</span></label>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-navy-700 mb-2">Images {editTurfId ? '(Select to replace existing)' : '(Required)'}</label>
                <input type="file" multiple accept="image/*" onChange={e => setSelectedImages(e.target.files)} className="input-field py-2" />
              </div>
            </div>
            
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-8">
              <button type="button" onClick={handleCancel} className="btn btn-secondary w-full sm:w-auto px-6" disabled={isSaving}>Cancel</button>
              <button type="submit" className="btn btn-primary w-full sm:w-auto px-8 flex items-center justify-center" disabled={isSaving}>
                {isSaving ? 'Saving...' : (editTurfId ? 'Update Turf' : 'Create Turf Profile')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Turf List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {turfs.map((turf) => (
          <div key={turf.id} className="card flex flex-col h-full overflow-hidden hover:shadow-card-hover transition-all duration-300 border border-navy-100 group">
            <div className="h-48 bg-navy-900 w-full relative overflow-hidden">
              <img 
                src={turf.images && turf.images.length > 0 ? turf.images[0].url : 'https://placehold.co/800x600/e2e8f0/64748b?text=No+Image'} 
                alt={turf.name}
                className="w-full h-full object-cover opacity-80 group-hover:scale-110 transition-transform duration-500" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-900/60 to-transparent"></div>
              
              {!turf.isVerified && (
                <div className="absolute top-3 right-3 bg-yellow-400/90 backdrop-blur-md text-yellow-900 text-xs font-bold px-3 py-1.5 rounded-full shadow-sm flex items-center">
                  Pending Verification
                </div>
              )}
              {turf.isVerified && (
                <div className="absolute top-3 right-3 bg-success/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-sm flex items-center">
                  Verified
                </div>
              )}
            </div>
            
            <div className="p-5 flex flex-col flex-grow bg-white">
              <h3 className="text-lg font-bold text-navy-900 mb-1 group-hover:text-primary-600 transition-colors">{turf.name}</h3>
              <p className="text-sm text-navy-500 mb-4 flex items-start line-clamp-2 min-h-[40px]">{turf.location.address}</p>
              
              <div className="bg-navy-50 rounded-xl p-3 grid grid-cols-2 gap-4 mb-5 border border-navy-100">
                <div>
                  <span className="block text-navy-500 text-xs font-semibold uppercase tracking-wider mb-0.5">Price</span>
                  <span className="font-extrabold text-navy-900">{formatCurrency(turf.basePricePerHour)}<span className="text-xs text-navy-500 font-normal">/hr</span></span>
                </div>
                <div>
                  <span className="block text-navy-500 text-xs font-semibold uppercase tracking-wider mb-0.5">Status</span>
                  <div className="flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-2 ${turf.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    <span className={`font-bold text-sm ${turf.isActive ? 'text-green-700' : 'text-red-600'}`}>
                      {turf.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-auto flex gap-3">
                <Link to={`/turfs/${turf.id}`} className="btn btn-secondary flex-1 text-sm justify-center bg-navy-50 border-navy-200 text-navy-700 hover:bg-navy-100 hover:text-navy-900">
                  Preview
                </Link>
                <button onClick={() => handleEditClick(turf)} className="btn btn-outline flex-1 text-sm justify-center border-primary-200 text-primary-700 hover:bg-primary-50">
                  Edit
                </button>
              </div>
            </div>
          </div>
        ))}

        {turfs.length === 0 && !isCreating && (
          <div className="col-span-full text-center py-24 bg-white rounded-2xl border border-dashed border-navy-300 shadow-sm animate-fade-in">
            <h3 className="text-xl font-bold text-navy-900 mb-2">No turfs listed yet</h3>
            <button onClick={() => setIsCreating(true)} className="btn btn-primary px-8 py-3 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center mx-auto mt-4">
              Add Your First Turf
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
