const EnquiriesTable = ({ data = [] }) => {
  return (
    <table>
      <thead>
        <tr>
          <th>Customer</th>
          <th>Status</th>
          <th>Date</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {data.map((row) => (
          <tr key={row.id}>
            <td>{row.customer}</td>
            <td>{row.status}</td>
            <td>{row.date}</td>
            <td>{/* actions */}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default EnquiriesTable;
