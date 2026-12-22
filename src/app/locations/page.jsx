import PlaceSearch from "../components/placeSearch";

export default function Locations() {
    return(
        <main className="bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 min-h-screen py-10 px-4">
            <div className="max-w-3xl mx-auto">
                <div className="text-center text-white mb-6">
                    <h1 className="text-4xl font-bold mb-4">Locations</h1>
                    <p className="text-lg">Find places to visit, eat and stay, with the access information we have for each one.</p>
                    <a href="/reviewbiz" className="mt-6 inline-block bg-white text-blue-600 font-semibold py-2 px-4 rounded-lg shadow hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-white">Leave A Review</a>
                </div>
                <PlaceSearch />
            </div>
        </main>
    )
}
