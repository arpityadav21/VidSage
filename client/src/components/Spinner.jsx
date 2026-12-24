function Spinner({ size = 20 }) {
    return (
        <span
            className="inline-block border-2 border-white border-t-transparent rounded-full animate-spin"
            style={{ width: size, height: size }}
        />
    )
}

export default Spinner