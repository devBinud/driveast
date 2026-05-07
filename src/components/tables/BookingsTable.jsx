const BookingsTable = ({ data = [] }) => {
  return (
    <table>
      <thead>
        <tr>
          <th>Customer</th>
          <th>Driver</th>
          <th>Trip Date</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr key={row.id}>
            <td>{row.customer}</td>
            <td>{row.driver}</td>
            <td>{row.tripDate}</td>
            <td>{row.status}</td>
            <td>{/* actions */}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default BookingsTable;
