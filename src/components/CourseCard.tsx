import { Star, Clock, Users, BookOpen } from "lucide-react";

interface CourseCardProps {
  title: string;
  category: string;
  rating: number;
  students: string;
  duration: string;
  price: number;
  isBestseller?: boolean;
}

export const CourseCard = ({ title, category, rating, students, duration, price, isBestseller }: CourseCardProps) => {
  return (
    <div className="relative group overflow-hidden rounded-2xl bg-[#0f111a] border border-white/5 p-6 hover:border-blue-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10">
      {isBestseller && (
        <div className="absolute top-6 right-6 flex items-center gap-1 bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-full text-xs font-bold border border-yellow-500/20">
          <Star className="w-3 h-3 fill-yellow-500" />
          BESTSELLER
        </div>
      )}
      
      <div className="mt-8 mb-4">
        <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
        <p className="text-gray-400 text-sm">{category}</p>
      </div>

      <div className="flex items-center gap-4 text-xs text-gray-500 mb-6">
        <div className="flex items-center gap-1">
          <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
          <span className="text-white font-medium">{rating}</span>
        </div>
        <div className="flex items-center gap-1">
          <Users className="w-3 h-3" />
          <span>{students}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{duration}</span>
        </div>
      </div>

      <div className="h-1 w-full bg-gray-800 rounded-full mb-6 overflow-hidden">
        <div className="h-full bg-blue-600 w-1/3 rounded-full" />
      </div>

      <button className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-colors">
        <BookOpen className="w-4 h-4" />
        Buy Now - ৳{price}
      </button>
    </div>
  );
};
