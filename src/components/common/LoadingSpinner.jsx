
const LoadingSpinner = ({ fullScreen = false, message = 'Loading...' }) => {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 ${
        fullScreen ? 'min-h-screen' : 'min-h-[220px]'
      }`}
    >
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#a37547]/20 border-t-[#471d2c]" />

      <p className="text-sm font-medium text-gray-500">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
